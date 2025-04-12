import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

// Upload a file to the server
export const uploadFile = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(`${API_URL}/files/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error uploading file:', error);
    if (error.response) {
      throw new Error(error.response.data.error || 'Error uploading file');
    } else {
      throw new Error('Network error while uploading file');
    }
  }
};

// Delete a file from the server
export const deleteFile = async (fileName) => {
  try {
    const response = await axios.delete(`${API_URL}/files/${fileName}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting file:', error);
    if (error.response) {
      throw new Error(error.response.data.error || 'Error deleting file');
    } else {
      throw new Error('Network error while deleting file');
    }
  }
};

export default {
  uploadFile,
  deleteFile
}; 