package com.foodloop.util;

import com.foodloop.exception.BusinessException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
public class FileStorageUtil {

    private static final long MAX_BYTES = 5L * 1024 * 1024;
    private final Path rootDir;

    public FileStorageUtil(@Value("${foodloop.upload.dir:./uploads}") String uploadDir) {
        this.rootDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.rootDir);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize upload directory.", ex);
        }
    }

    /**
     * Validates real image magic bytes (JPEG, PNG, WebP) instead of trusting filename extensions or Content-Type headers.
     */
    public String storeValidatedImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BusinessException("Image exceeds maximum allowed size of 5 MB.", HttpStatus.BAD_REQUEST);
        }

        byte[] header = new byte[12];
        try (InputStream is = file.getInputStream()) {
            int read = is.read(header);
            if (read < 4) {
                throw new BusinessException("Uploaded file is corrupted or too small to be a valid image.");
            }
        } catch (IOException ex) {
            throw new BusinessException("Failed to inspect uploaded file.", HttpStatus.INTERNAL_SERVER_ERROR);
        }

        String safeExtension = detectSafeImageExtension(header);
        if (safeExtension == null) {
            throw new BusinessException("Only authentic JPEG, PNG, or WebP images are permitted.");
        }

        String fileName = UUID.randomUUID() + safeExtension;
        Path target = rootDir.resolve(fileName).normalize();
        if (!target.startsWith(rootDir)) {
            throw new BusinessException("Invalid storage path.", HttpStatus.BAD_REQUEST);
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new BusinessException("Failed to store uploaded image.", HttpStatus.INTERNAL_SERVER_ERROR);
        }

        return "/uploads/" + fileName;
    }

    private String detectSafeImageExtension(byte[] b) {
        // JPEG: FF D8 FF
        if ((b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return ".jpg";
        }
        // PNG: 89 50 4E 47
        if ((b[0] & 0xFF) == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47) {
            return ".png";
        }
        // WebP: RIFF....WEBP
        if (b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
            && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return ".webp";
        }
        return null;
    }
}
