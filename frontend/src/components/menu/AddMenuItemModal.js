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

const AddMenuItemModal = ({ show, onHide, onAddMenuItem, categories, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    imageUrl: '',
    calories: '',
    allergens: '',
    available: true
  });
  
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState(null);
  const fileInputRef = useRef(null);

  // Available images from placeholders
  const availableImages = [
    { name: "Burger", path: placeholderImages.burger },
    { name: "Pizza", path: placeholderImages.pizza },
    { name: "Salad", path: placeholderImages.salad },
    { name: "Pasta", path: placeholderImages.pasta },
    { name: "Sandwich", path: placeholderImages.sandwich }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    
    // Clear error when field is being edited
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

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
      
      // Save the file name for later deletion if needed
      setUploadedFileName(uploadResult.fileName);
      
      // Create a URL for the uploaded image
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
    const newErrors = {};
    let isValid = true;
    
    // Validate name (required, min/max length)
    if (!formData.name.trim()) {
      newErrors.name = 'Menu item name is required';
      isValid = false;
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
      isValid = false;
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Name cannot exceed 100 characters';
      isValid = false;
    }
    
    // Validate price (required, must be a positive number)
    if (!formData.price) {
      newErrors.price = 'Price is required';
      isValid = false;
    } else if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Price must be a positive number';
      isValid = false;
    }
    
    // Validate imageUrl (must be a valid URL if provided)
    if (formData.imageUrl && !uploadedImage && !isValidUrl(formData.imageUrl)) {
      newErrors.imageUrl = 'Please enter a valid URL';
      isValid = false;
    }
    
    // Validate calories (must be a positive number if provided)
    if (formData.calories && (isNaN(parseInt(formData.calories, 10)) || parseInt(formData.calories, 10) < 0)) {
      newErrors.calories = 'Calories must be a non-negative number';
      isValid = false;
    }
    
    setErrors(newErrors);
    return isValid;
  };
  
  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!validateForm()) {
      return;
    }
    
    console.log('Form data validated successfully:', formData);
    
    // Process the category ID properly
    let categoryId = null;
    if (formData.categoryId) {
      try {
        categoryId = parseInt(formData.categoryId, 10);
        console.log('Parsed categoryId:', categoryId);
      } catch (e) {
        console.error('Error parsing categoryId:', e);
        categoryId = null;
      }
    }
    
    const menuItem = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      calories: formData.calories ? parseInt(formData.calories, 10) : null,
      categoryId: categoryId,
      imageUrl: formData.imageUrl.trim() || null,
      allergens: formData.allergens.trim() || null,
      isAvailable: formData.available,
      userId: 1 // Add a default userId
    };
    
    console.log('Sending menu item data:', menuItem);
    
    try {
      await onAddMenuItem(menuItem);
      console.log('Menu item added successfully');
      // No file cleanup needed here - backend handles old image deletion if update occurs
      resetForm(false); // Reset form but don't trigger file cleanup
    } catch (err) {
      console.error('Error in AddMenuItemModal:', err);
      if (err.type === 'not_found') {
        setError('Restaurant not found. Please check if the restaurant exists.');
      } else if (err.type === 'validation') {
        setError(`Validation error: ${err.details || 'Please check all fields'}`);
      } else {
        setError(`Failed to add menu item: ${err.message || 'Please try again'}`);
      }
    }
  };
  
  const resetForm = (cleanUpFile = true) => {
    // File cleanup is now mainly handled by the backend during update/delete
    // We might still want to clean up if the modal is simply closed without saving.
    if (cleanUpFile && uploadedFileName) {
      try {
        // Use a timeout to avoid potential race conditions
        setTimeout(async () => {
          await deleteFile(uploadedFileName);
          console.log("Cleanup: Deleted unused file:", uploadedFileName);
        }, 500);
      } catch (err) {
        console.error("Error cleaning up uploaded file:", err);
      }
    }
    
    setFormData({
      name: '',
      description: '',
      price: '',
      categoryId: '',
      imageUrl: '',
      calories: '',
      allergens: '',
      available: true
    });
    setErrors({});
    setError('');
    setUploadedImage(null);
    setUploadedFileName(null);
  };

  const handleClose = () => {
    // Trigger cleanup if closing without saving
    resetForm(true);
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Add Menu Item</Modal.Title>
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
                  isInvalid={!!errors.name}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.name}
                </Form.Control.Feedback>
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
            <Form.Text className="text-muted">
              Maximum 500 characters
            </Form.Text>
          </Form.Group>
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Price ($) <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="number"
                  step="0.01"
                  min="0"
                  name="price"
                  placeholder="Enter price"
                  value={formData.price}
                  onChange={handleChange}
                  isInvalid={!!errors.price}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.price}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Calories</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  name="calories"
                  placeholder="Enter calories (optional)"
                  value={formData.calories}
                  onChange={handleChange}
                  isInvalid={!!errors.calories}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.calories}
                </Form.Control.Feedback>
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
                    style={{ maxHeight: '150px', maxWidth: '100%', objectFit: 'cover' }}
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
              isInvalid={!!errors.imageUrl}
              disabled={!!uploadedImage}
            />
            <Form.Control.Feedback type="invalid">
              {errors.imageUrl}
            </Form.Control.Feedback>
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
                Adding...
              </>
            ) : (
              'Add Item'
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default AddMenuItemModal; 