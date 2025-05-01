import os
import urllib.request
import uuid

# Create the directory if it doesn't exist
os.makedirs('backend/uploads/food_images', exist_ok=True)

# Dictionary of food items and their image URLs
food_images = {
    'classic_burger': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=500',
    'cheeseburger': 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?q=80&w=500',
    'deluxe_burger': 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?q=80&w=500',
    'french_fries': 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?q=80&w=500',
    'onion_rings': 'https://images.unsplash.com/photo-1639024471283-03518883512d?q=80&w=500',
    'soda': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=500',
    'milkshake': 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=500',
    'ice_cream': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?q=80&w=500',
    'chocolate_cake': 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=500',
    'bruschetta': 'https://images.unsplash.com/photo-1572695157349-c7b080718964?q=80&w=500',
    'mozzarella_sticks': 'https://images.unsplash.com/photo-1548340748-6d2b7d7da280?q=80&w=500',
    'grilled_salmon': 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=500',
    'pasta_primavera': 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?q=80&w=500',
    'wine': 'https://images.unsplash.com/photo-1553361371-9513901a9dde?q=80&w=500',
    'craft_beer': 'https://images.unsplash.com/photo-1584225064785-c62a8b43d148?q=80&w=500',
    'tiramisu': 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?q=80&w=500',
    'cheesecake': 'https://images.unsplash.com/photo-1524351199678-941a58a3df50?q=80&w=500',
    'daily_special': 'https://images.unsplash.com/photo-1564671165093-20688ff1fffa?q=80&w=500',
    'seasonal_item': 'https://images.unsplash.com/photo-1547496502-affa22d38842?q=80&w=500',
    'chefs_special': 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?q=80&w=500',
    'seasonal_salad': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=500',
    'soup': 'https://images.unsplash.com/photo-1603105037880-880cd4edfb0d?q=80&w=500',
    'lunch_plate': 'https://images.unsplash.com/photo-1594834749740-74b3f6764be4?q=80&w=500',
    'vegetarian_option': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=500',
    'sandwich': 'https://images.unsplash.com/photo-1554433607-66b5efe9d304?q=80&w=500',
    'fruit_cup': 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?q=80&w=500',
    'pastry': 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?q=80&w=500',
    'coffee': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=500',
    'tea': 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?q=80&w=500',
    'hot_chocolate': 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?q=80&w=500',
    'iced_coffee': 'https://images.unsplash.com/photo-1527156231393-7023794f363c?q=80&w=500',
    'lemonade': 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?q=80&w=500',
    'water': 'https://images.unsplash.com/photo-1523362628745-0c100150b504?q=80&w=500',
    'weekly_special': 'https://images.unsplash.com/photo-1535473895227-bdecb20fb157?q=80&w=500',
    'student_meal_deal': 'https://images.unsplash.com/photo-1493770348161-369560ae357d?q=80&w=500'
}

# Dictionary to map food names to their respective UUIDs
food_to_uuid = {}

# Download images and generate UUIDs
for food_name, url in food_images.items():
    try:
        # Generate UUID for each image
        image_uuid = str(uuid.uuid4())
        food_to_uuid[food_name] = image_uuid
        
        # Define the file path
        file_path = f'backend/uploads/{image_uuid}.jpg'
        
        # Download the image
        print(f"Downloading {food_name}...")
        urllib.request.urlretrieve(url, file_path)
        print(f"Downloaded {food_name} to {file_path}")
        
    except Exception as e:
        print(f"Failed to download {food_name}: {str(e)}")

# Print the mapping for use in DataInitializer
print("\nImage UUIDs for DataInitializer:")
print("====================================")
for food_name, image_uuid in food_to_uuid.items():
    print(f"'{food_name}': 'uploads/{image_uuid}.jpg',") 