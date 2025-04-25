import React, { useState, useRef, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Spinner } from 'react-bootstrap';
import { uploadFile, deleteFile } from '../../services/fileService';

// Use placeholder URLs instead of imports
const placeholderImages = {
  burger: 'https://via.placeholder.com/150?text=Burger',
  pizza: 'https://via.placeholder.com/150?text=Pizza',
  salad: 'https://via.placeholder.com/150?text=Salad',
  pasta: 'https://via.placeholder.com/150?text=Pasta',
  sandwich: 'https://via.placeholder.com/150?text=Sandwich'
};

const EditMenuItemModal = ({ show, onHide, onUpdateMenuItem, menuItem, categories, isLoading }) => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    description: '',
    price: '',
    categoryId: '',
    imageUrl: '',
    calories: '',
    allergens: '',
    available: true
  });
  
  const [error, setError] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState('');
  const fileInputRef = useRef(null);
  
  // Available images from placeholders
  const availableImages = [
    { name: "Burger", path: placeholderImages.burger },
    { name: "Pizza", path: placeholderImages.pizza },
    { name: "Salad", path: placeholderImages.salad },
    { name: "Pasta", path: placeholderImages.pasta },
    { name: "Sandwich", path: placeholderImages.sandwich }
  ];
  
  // Set initial form data when menu item changes
  useEffect(() => {
    if (menuItem) {
      setFormData({
        id: menuItem.id,
        name: menuItem.name || '',
        description: menuItem.description || '',
        price: menuItem.price || '',
        categoryId: menuItem.categoryId || '',
        imageUrl: menuItem.imageUrl || '',
        calories: menuItem.calories || '',
        allergens: menuItem.allergens || '',
        available: menuItem.isAvailable !== false
      });
      
      // Save the original image URL
      setOriginalImageUrl(menuItem.imageUrl || '');
      
      // If the menu item has an image URL, check if it's one of our uploaded images
      if (menuItem.imageUrl && menuItem.imageUrl.includes('/api/files/')) {
        setUploadedImage(menuItem.imageUrl);
        // Extract the filename from the URL
        const fileName = menuItem.imageUrl.split('/').pop();
        setUploadedFileName(fileName);
      } else {
        setUploadedImage(null);
        setUploadedFileName(null);
      }
    }
  }, [menuItem]);
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'categoryId') {
      console.log('Category ID changed to:', value);
      // Explicitly set to null for empty string
      const categoryIdValue = value === '' ? null : value;
      setFormData(prev => ({ ...prev, [name]: categoryIdValue }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  
  // Triggers when file is dropped
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };
  
  // Triggers when file is selected with click
  const handleChange2 = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };
  
  // Handle the file
  const handleFile = async (file) => {
    try {
      setUploadingImage(true);
      
      // Upload the file to the server
      const uploadResult = await uploadFile(file);
      
      // If we already had an uploaded file, delete the old one
      if (uploadedFileName && uploadedFileName !== uploadResult.fileName) {
        try {
          await deleteFile(uploadedFileName);
        } catch (error) {
          console.error("Error deleting previous file:", error);
        }
      }
      
      // Save the new file name
      setUploadedFileName(uploadResult.fileName);
      
      // Update the image URL
      setUploadedImage(uploadResult.fileUrl);
      setFormData({
        ...formData,
        imageUrl: uploadResult.fileUrl
      });
      
      setUploadingImage(false);
    } catch (error) {
      setError(`Error uploading image: ${error.message}`);
      setUploadingImage(false);
    }
  };
  
  // Handle click on the drag area to open file dialog
  const onButtonClick = () => {
    fileInputRef.current.click();
  };
  
  const validateForm = () => {
    // Basic validation
    if (!formData.name.trim()) {
      setError('Name is required');
      return false;
    }
    
    if (!formData.price || isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      setError('Valid price is required');
      return false;
    }
    
    return true;
  };
  
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!validateForm()) {
      return;
    }

    // Debug the category ID
    console.log('Category ID before processing:', formData.categoryId, 'Type:', typeof formData.categoryId);
    
    // Process the category ID properly
    let categoryId = null;
    if (formData.categoryId !== undefined && formData.categoryId !== null) {
      // Try to convert to a number, but only if it's a non-empty string
      if (formData.categoryId !== '') {
        try {
          categoryId = parseInt(formData.categoryId, 10);
          // If parsing resulted in NaN, revert to null
          if (isNaN(categoryId)) {
            categoryId = null;
          }
        } catch (e) {
          // If parseInt fails, set to null explicitly
          categoryId = null;
        }
      }
    }
    
    console.log('Category ID after processing:', categoryId, 'Type:', typeof categoryId);

    const menuItemUpdate = {
      id: formData.id,
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      calories: formData.calories ? parseInt(formData.calories, 10) : null,
      categoryId: categoryId, // Use the processed value
      imageUrl: formData.imageUrl.trim() || null,
      allergens: formData.allergens.trim() || null,
      isAvailable: formData.available
    };
    
    // Debug the final payload
    console.log('Update payload:', menuItemUpdate);
    
    try {
      await onUpdateMenuItem(menuItemUpdate);
      // No file cleanup needed here - backend handles old image deletion
      onHide();
    } catch (err) {
      setError('Failed to update menu item. Please try again.');
      console.error('Error in EditMenuItemModal:', err);
    }
  };
  
  const handleClose = () => {
    // No explicit file cleanup needed here anymore
    // Unsaved uploaded file might be orphaned if user cancels, 
    // but backend update/delete handles the main cases.
    // A separate cleanup job could handle orphaned files later.
    onHide();
  };
  
  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Edit Menu Item</Modal.Title>
      </Modal.Header>
      
      <Form noValidate onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <div className="alert alert-danger">{error}</div>}
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Name <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  placeholder="Enter item name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Category</Form.Label>
                <Form.Select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                >
                  <option value="">No Category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted">
                  Items without a category will be shown under "Uncategorized"
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              placeholder="Enter item description"
              value={formData.description}
              onChange={handleChange}
              maxLength={500}
            />
            <Form.Text muted>
              {formData.description.length}/500 characters
            </Form.Text>
          </Form.Group>
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Price <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="number"
                  name="price"
                  placeholder="Enter price"
                  value={formData.price}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  required
                />
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Calories</Form.Label>
                <Form.Control
                  type="number"
                  name="calories"
                  placeholder="Enter calories (optional)"
                  value={formData.calories}
                  onChange={handleChange}
                  step="1"
                  min="0"
                />
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3">
            <Form.Label>Image</Form.Label>
            <div 
              className="drag-area border rounded p-4 mb-2 text-center"
              onDragOver={handleDrag}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={onButtonClick}
              style={{ cursor: 'pointer', backgroundColor: '#f9f9f9' }}
            >
              <input
                ref={fileInputRef}
                type="file"
                style={{ display: 'none' }}
                onChange={handleChange2}
                accept="image/*"
              />
              {uploadingImage ? (
                <div className="text-center p-3">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Uploading image...
                </div>
              ) : uploadedImage ? (
                <>
                  <img 
                    src={uploadedImage}
                    alt="Uploaded"
                    style={{ maxHeight: '150px', maxWidth: '100%' }}
                  />
                  <div>Drag new image or click to replace</div>
                </>
              ) : formData.imageUrl ? (
                <>
                  <img 
                    src={formData.imageUrl.startsWith('http') ? formData.imageUrl : `http://localhost:8080/${formData.imageUrl}`}
                    alt={formData.name}
                    style={{ maxHeight: '150px', maxWidth: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/150x150?text=Invalid+Image';
                    }}
                  />
                  <div>Drag new image or click to replace</div>
                </>
              ) : (
                <>
                  <i className="bi bi-cloud-upload" style={{ fontSize: '2rem' }}></i>
                  <p className="mb-0">Drag & drop an image here, or click to select</p>
                </>
              )}
            </div>
            <Form.Control
              type="text"
              name="imageUrl"
              placeholder="Or enter image URL"
              value={!uploadedImage ? formData.imageUrl : ''}
              onChange={handleChange}
              disabled={!!uploadedImage}
            />
            <Form.Select
              className="mt-2"
              onChange={(e) => {
                if (e.target.value) {
                  setFormData({
                    ...formData,
                    imageUrl: e.target.value
                  });
                  setUploadedImage(null);
                }
              }}
              disabled={!!uploadedImage}
            >
              <option value="">Select an image</option>
              {availableImages.map((img, index) => (
                <option key={index} value={img.path}>
                  {img.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Label>Allergens</Form.Label>
            <Form.Control
              type="text"
              name="allergens"
              placeholder="Enter allergens (e.g., nuts, dairy, gluten)"
              value={formData.allergens}
              onChange={handleChange}
            />
          </Form.Group>
          
          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              id="available"
              name="available"
              label="Item is available"
              checked={formData.available}
              onChange={handleChange}
            />
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={isLoading || uploadingImage}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            type="submit" 
            disabled={isLoading || uploadingImage}
          >
            {isLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EditMenuItemModal; 