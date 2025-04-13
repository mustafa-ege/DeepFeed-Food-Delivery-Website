package com.deepfeed.backend.controller;

import com.deepfeed.backend.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private static final Logger logger = Logger.getLogger(FileController.class.getName());
    
    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadFile(@RequestParam("file") MultipartFile file) {
        try {
            // Validate that the file is not empty
            if (file.isEmpty()) {
                throw new IllegalArgumentException("File is empty");
            }
            
            // Validate file size
            if (file.getSize() > 5 * 1024 * 1024) { // 5MB limit
                throw new IllegalArgumentException("File size exceeds maximum limit of 5MB");
            }
            
            // Validate content type (ensure it's an image)
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                throw new IllegalArgumentException("Only image files are allowed");
            }
            
            // Store the file
            String fileName = fileStorageService.storeFile(file);
            logger.info("File uploaded successfully: " + fileName + " (" + contentType + ")");
            
            String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/api/files/")
                    .path(fileName)
                    .toUriString();
            
            Map<String, String> response = new HashMap<>();
            response.put("fileName", fileName);
            response.put("fileUrl", fileDownloadUri);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception ex) {
            logger.log(Level.SEVERE, "Error uploading file", ex);
            Map<String, String> response = new HashMap<>();
            response.put("error", ex.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/{fileName:.+}")
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName, HttpServletRequest request) {
        try {
            // Load file as Resource
            Resource resource = fileStorageService.loadFileAsResource(fileName);
            
            // If resource is null, return a default image or 404
            if (resource == null) {
                logger.warning("File not found: " + fileName + " - returning 404");
                return ResponseEntity.notFound().build();
            }

            // Try to determine file's content type
            String contentType = null;
            try {
                contentType = request.getServletContext().getMimeType(resource.getFile().getAbsolutePath());
            } catch (IOException ex) {
                logger.info("Could not determine file type for: " + fileName);
            }

            // Fallback to the default content type if type could not be determined
            if (contentType == null) {
                contentType = "application/octet-stream";
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);
        } catch (Exception ex) {
            logger.log(Level.WARNING, "Error serving file: " + fileName, ex);
            return ResponseEntity.notFound().build();
        }
    }
    
    @DeleteMapping("/{fileName:.+}")
    public ResponseEntity<Map<String, Boolean>> deleteFile(@PathVariable String fileName) {
        Map<String, Boolean> response = new HashMap<>();
        
        try {
            // Validate the filename to ensure it matches expected format
            if (fileName == null || fileName.isEmpty() || !fileName.matches("[a-zA-Z0-9\\-]+\\.[a-zA-Z0-9]+")) {
                logger.warning("Invalid filename for deletion: " + fileName);
                response.put("deleted", false);
                return ResponseEntity.ok(response);
            }
            
            boolean deleted = fileStorageService.deleteFile(fileName);
            response.put("deleted", deleted);
            
            if (deleted) {
                logger.info("File deleted successfully via controller endpoint: " + fileName);
            } else {
                logger.warning("File not found for deletion via controller endpoint: " + fileName);
            }
            
            // Return 200 OK regardless of whether the file was found/deleted
            // The service layer handles the actual logic related to menu items
            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            logger.log(Level.WARNING, "Error during file deletion via controller endpoint: " + fileName, ex);
            response.put("deleted", false);
            return ResponseEntity.ok(response);
        }
    }
}