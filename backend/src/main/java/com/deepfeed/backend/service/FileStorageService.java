package com.deepfeed.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import java.util.logging.Logger;

@Service
public class FileStorageService {

    private static final Logger logger = Logger.getLogger(FileStorageService.class.getName());
    private final Path fileStorageLocation;

    public FileStorageService(@Value("${file.upload-dir:uploads}") String uploadDir) {
        // Use absolute path to avoid relative path issues
        File file = new File(uploadDir);
        if (!file.isAbsolute()) {
            // If not absolute, resolve against the current working directory
            String currentDir = System.getProperty("user.dir");
            file = new File(currentDir, uploadDir);
        }
        
        this.fileStorageLocation = file.toPath().normalize();
        logger.info("File storage location set to: " + this.fileStorageLocation);
        
        try {
            Files.createDirectories(this.fileStorageLocation);
            logger.info("Created directory: " + this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create the directory where the uploaded files will be stored: " + this.fileStorageLocation, ex);
        }
    }

    public String storeFile(MultipartFile file) {
        // Normalize file name
        String originalFileName = StringUtils.cleanPath(file.getOriginalFilename());
        
        try {
            // Check if the file's name contains invalid characters
            if (originalFileName.contains("..")) {
                throw new RuntimeException("Sorry! Filename contains invalid path sequence " + originalFileName);
            }

            // Generate a unique file name to prevent overwrites
            String fileExtension = "";
            if (originalFileName.contains(".")) {
                fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }
            String uniqueFileName = UUID.randomUUID().toString() + fileExtension;
            
            // Copy file to the target location (Replacing existing file with the same name)
            Path targetLocation = this.fileStorageLocation.resolve(uniqueFileName);
            logger.info("Storing file at: " + targetLocation);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            return uniqueFileName;
        } catch (IOException ex) {
            throw new RuntimeException("Could not store file " + originalFileName + ". Please try again!", ex);
        }
    }

    public Resource loadFileAsResource(String fileName) {
        try {
            Path filePath = this.fileStorageLocation.resolve(fileName).normalize();
            logger.info("Loading file from: " + filePath);
            
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists()) {
                return resource;
            } else {
                logger.warning("File not found: " + filePath);
                // Instead of throwing exception or using a placeholder, return null
                // to let the controller handle the missing file
                return null;
            }
        } catch (MalformedURLException ex) {
            logger.warning("Malformed URL for file: " + fileName);
            return null;
        }
    }
    
    public boolean deleteFile(String fileName) {
        try {
            // Handle null or empty fileName
            if (fileName == null || fileName.isEmpty()) {
                logger.warning("Attempted to delete file with null/empty name");
                return false;
            }
            
            Path filePath = this.fileStorageLocation.resolve(fileName).normalize();
            logger.info("Deleting file: " + filePath);
            return Files.deleteIfExists(filePath);
        } catch (IOException ex) {
            logger.warning("Error deleting file " + fileName + ": " + ex.getMessage());
            return false;
        } catch (Exception ex) {
            // Catch any other exceptions to prevent crashing
            logger.warning("Unexpected error deleting file " + fileName + ": " + ex.getMessage());
            return false;
        }
    }
    
    public String getFileUrl(String fileName) {
        return "/api/files/" + fileName;
    }
} 