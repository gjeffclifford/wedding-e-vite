# Image Optimization Script for Wedding E-Vite
# This script optimizes images in the allyzza-kenneth folder for web performance

$sourceDir = "public\weddings\allyzza-kenneth"
$backupDir = "public\weddings\allyzza-kenneth\backup"

# Create backup directory
if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir | Out-Null
    Write-Host "Created backup directory: $backupDir"
}

# Get all image files (excluding SVGs and already optimized files)
$imageFiles = Get-ChildItem -Path $sourceDir -Include *.jpg, *.jpeg, *.png, *.webp -Recurse | 
              Where-Object { $_.DirectoryName -ne $backupDir }

Write-Host "Found $($imageFiles.Count) images to optimize"

# Check if ImageMagick is available
$magickAvailable = Get-Command magick -ErrorAction SilentlyContinue

if (-not $magickAvailable) {
    Write-Host "ImageMagick not found. Please install it from: https://imagemagick.org/script/download.php"
    Write-Host "Alternatively, you can use online tools like: https://squoosh.app/"
    exit 1
}

foreach ($file in $imageFiles) {
    Write-Host "Processing: $($file.Name)"
    
    # Backup original file
    $backupPath = Join-Path $backupDir $file.Name
    Copy-Item -Path $file.FullName -Destination $backupPath -Force
    
    # Get file info before optimization
    $originalSize = (Get-Item $file.FullName).Length / 1KB
    
    # Optimize based on file type
    switch ($file.Extension.ToLower()) {
        { $_ -in ".jpg", ".jpeg" } {
            # Optimize JPEG: quality 80, progressive
            magick mogrify -quality 80 -strip -interlace Plane $file.FullName
        }
        ".png" {
            # Optimize PNG: quality 85, strip metadata
            magick mogrify -quality 85 -strip $file.FullName
        }
        ".webp" {
            # Optimize WebP: quality 80
            magick mogrify -quality 80 -strip $file.FullName
        }
    }
    
    # Get file info after optimization
    $newSize = (Get-Item $file.FullName).Length / 1KB
    $reduction = [math]::Round(($originalSize - $newSize) / $originalSize * 100, 2)
    
    Write-Host "  Original: $([math]::Round($originalSize, 2)) KB -> New: $([math]::Round($newSize, 2)) KB (Reduced by $reduction%)"
}

Write-Host "Image optimization complete!"
Write-Host "Original files backed up to: $backupDir"
Write-Host "If you're satisfied with the results, you can delete the backup folder."
