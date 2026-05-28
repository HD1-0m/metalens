from PIL import Image
from PIL.ExifTags import TAGS
import sys
import os

def extract_metadata(image_path):
    """Extracts EXIF metadata from an image."""
    try:
        image = Image.open(image_path)
        exifdata = image.getexif()
        
        metadata = {}
        if not exifdata:
            return None
            
        for tag_id in exifdata:
            tag = TAGS.get(tag_id, tag_id)
            data = exifdata.get(tag_id)
            
            # Decode bytes
            if isinstance(data, bytes):
                try:
                    data = data.decode()
                except:
                    data = str(data)
            
            metadata[tag] = data
            
        return metadata
    except Exception as e:
        print(f"Error: {e}")
        return None

def display_metadata(metadata):
    """Displays metadata in a clean key-value format."""
    if not metadata:
        print("No metadata found")
        return

    print("-" * 30)
    print("IMAGE METADATA")
    print("-" * 30)
    
    # Priority fields
    priority = ['Make', 'Model', 'DateTime', 'ISOSpeedRatings', 'ExposureTime', 'FNumber']
    
    for p in priority:
        if p in metadata:
            print(f"{p}: {metadata[p]}")
            
    print("-" * 30)
    
    # All other fields
    for key, value in metadata.items():
        if key not in priority:
            print(f"{key}: {value}")

def main():
    if len(sys.argv) < 2:
        print("Usage: python script.py <image_path>")
        return

    image_path = sys.argv[1]
    
    if not os.path.exists(image_path):
        print(f"File not found: {image_path}")
        return

    metadata = extract_metadata(image_path)
    display_metadata(metadata)

if __name__ == "__main__":
    main()
