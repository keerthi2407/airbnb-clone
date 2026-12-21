import { DemoListing } from "./demoListings";
import indiaPhotos from "./indiaPhotos.json";

type CompactStay = [
  title: string,
  city: string,
  category: string,
  price: number,
  rating: number,
  roomCount: number,
  bathroomCount: number,
  guestCount: number,
  photoId: string,
  description: string
];

const EXTRA_PHOTOS = [
  "1518780664697-55e3ad937233",
  "1449158743715-0a90ebb6d2d8",
  "1510798831971-661eb04b3739",
  "1520250497591-112f2f40a3f4",
  "1582719478250-c89cae4dc85b",
  "1499793983690-e29da59ef1c2",
];

// 100 diverse, relaxing holiday stays across India covering every category
const INDIA_HOLIDAY_STAYS: CompactStay[] = [
  // Beach (Goa, Kerala, Andaman, Gokarna, Pondicherry, Odisha, Maharashtra)
  ["Palm Cove Villa in Morjim", "Morjim, Goa", "Beach", 9200, 4.94, 3, 3, 6, "1499793983690-e29da59ef1c2", "Breezy Goan beach villa two minutes from Morjim sands with plunge pool and hammock porch."],
  ["Sunset Shore House in Varkala", "Varkala, Kerala", "Beach", 6400, 4.91, 2, 2, 4, "1507525428034-b723cf961d3e", "Cliffside coastal retreat overlooking the Arabian Sea with Ayurvedic breakfast."],
  ["White Sand Bungalow in Radhanagar", "Havelock, Andaman", "Beach", 11500, 4.96, 2, 2, 4, "1439066615861-d1af74d74000", "Tranquil island cottage steps from turquoise waters and coral reefs."],
  ["Quiet Bay Cottage in Gokarna", "Gokarna, Karnataka", "Beach", 4800, 4.88, 2, 1, 4, "1500530855697-b586d89ba3ee", "Minimalist coastal cottage tucked among coconut palms near Kudle Beach."],
  ["French Quarter Courtyard in Pondicherry", "White Town, Puducherry", "Beach", 7100, 4.92, 2, 2, 4, "1522708323590-d24dbb6b0267", "Restored heritage home a short stroll from Promenade Beach and cafes."],
  ["Konkan Seafront Villa in Tarkarli", "Tarkarli, Maharashtra", "Beach", 5900, 4.87, 3, 2, 6, "1512917774080-9991f1c4c750", "Peaceful Konkan villa with Malvani dining and dolphin-spotting boat access."],
  ["Golden Sands Retreat in Puri", "Puri, Odisha", "Beach", 5200, 4.85, 2, 2, 4, "1499793983690-e29da59ef1c2", "Airy sea-facing apartment overlooking Bay of Bengal sunrises."],
  ["Mandarmani Driftwood Villa", "Mandarmani, West Bengal", "Beach", 4600, 4.84, 2, 2, 4, "1507525428034-b723cf961d3e", "Calm beachfront stay ideal for long shoreline walks and seafood dinners."],
  ["Alibaug Coconut Grove House", "Alibaug, Maharashtra", "Beach", 12800, 4.93, 4, 3, 8, "1571896349842-33c89424de2d", "Weekend escape near Mandwa jetty with private lawn and veranda."],
  ["Marari Fisherman's Villa", "Mararikulam, Kerala", "Beach", 8400, 4.95, 2, 2, 4, "1520250497591-112f2f40a3f4", "Traditional Kerala tiled-roof villa nestled beside quiet Marari Beach."],

  // Countryside & Tea/Coffee Estates (Coorg, Munnar, Wayanad, Ooty, Darjeeling, Chikmagalur, Coonoor)
  ["Misty Coffee Estate in Coorg", "Madikeri, Karnataka", "Countryside", 6800, 4.95, 3, 2, 6, "1510798831971-661eb04b3739", "Heritage planter's bungalow surrounded by 40 acres of shade-grown coffee."],
  ["Tea Garden Cottage in Munnar", "Munnar, Kerala", "Countryside", 6200, 4.93, 2, 2, 4, "1518780664697-55e3ad937233", "Cozy hilltop cottage wrapped in emerald tea slopes and morning mist."],
  ["Bamboo Valley Villa in Wayanad", "Kalpetta, Kerala", "Countryside", 5900, 4.90, 2, 2, 4, "1449158743715-0a90ebb6d2d8", "Eco-friendly timber villa beside a mountain stream and spice trails."],
  ["Nilgiri Pine Bungalow in Coonoor", "Coonoor, Tamil Nadu", "Countryside", 7400, 4.94, 3, 2, 6, "1542718610-a1d656d1884c", "Colonial-era stone cottage with fireplace and rolling tea-valley views."],
  ["Kanchenjunga View Homestay in Darjeeling", "Darjeeling, West Bengal", "Countryside", 5100, 4.92, 2, 1, 4, "1464822759023-fed622ff2c3b", "Warm wooden home serving Darjeeling first-flush tea on a sunlit deck."],
  ["Mullayanagiri Ridge Stay in Chikmagalur", "Chikmagalur, Karnataka", "Countryside", 6500, 4.91, 2, 2, 4, "1510798831971-661eb04b3739", "Serene estate cabin with private bonfire pit and birdwatching trails."],
  ["Ooty Rose Garden Chalet", "Ooty, Tamil Nadu", "Countryside", 5800, 4.89, 2, 2, 4, "1518780664697-55e3ad937233", "Charming Nilgiri cottage with manicured garden and cozy attic."],
  ["Kodaikanal Pine Forest Cabin", "Kodaikanal, Tamil Nadu", "Countryside", 6100, 4.93, 2, 2, 4, "1449158743715-0a90ebb6d2d8", "Secluded log cabin surrounded by eucalyptus groves and misty trails."],
  ["Yercaud Citrus Orchard Villa", "Yercaud, Tamil Nadu", "Countryside", 4900, 4.86, 2, 2, 4, "1542718610-a1d656d1884c", "Relaxing Shevaroy Hills retreat overlooking lush coffee and orange trees."],
  ["Araku Valley Bamboo Retreat", "Araku Valley, Andhra Pradesh", "Countryside", 4300, 4.88, 2, 1, 4, "1520250497591-112f2f40a3f4", "Peaceful Eastern Ghats valley stay with organic coffee and waterfalls nearby."],

  // Lake & Backwaters (Alleppey, Kumarakom, Udaipur, Nainital, Bhimtal, Bhopal, Srinagar)
  ["Luxury Houseboat in Alleppey", "Alappuzha, Kerala", "Lake", 11200, 4.96, 2, 2, 4, "1515263487990-61b07816b324", "Private kettuvallam houseboat cruising tranquil palm-lined backwaters."],
  ["Vembanad Lagoon Villa in Kumarakom", "Kumarakom, Kerala", "Lake", 12400, 4.95, 3, 3, 6, "1512917774080-9991f1c4c750", "Waterfront Kerala villa with private jetty and sunset canoe rides."],
  ["Pichola Lakefront Haveli in Udaipur", "Udaipur, Rajasthan", "Lake", 10800, 4.97, 2, 2, 4, "1564507592333-c60657eea523", "Restored Rajasthani haveli with rooftop dining overlooking Lake Pichola."],
  ["Naini Lake Attic Suite in Nainital", "Nainital, Uttarakhand", "Lake", 6700, 4.90, 2, 2, 4, "1520984032042-162d526883e0", "Hillside suite with panoramic lake views and oak-forest walks."],
  ["Bhimtal Island View Cottage", "Bhimtal, Uttarakhand", "Lake", 5400, 4.89, 2, 1, 4, "1506744038136-46273834b3fb", "Quiet Kumaon cottage overlooking emerald waters and pine hills."],
  ["Dal Lake Cedar Houseboat in Srinagar", "Srinagar, Jammu & Kashmir", "Lake", 9600, 4.94, 2, 2, 4, "1515263487990-61b07816b324", "Hand-carved walnut wood houseboat with shikara transfers and Kahwa tea."],
  ["Powai Lake Sky Loft in Mumbai", "Mumbai, Maharashtra", "Lake", 8200, 4.86, 2, 2, 4, "1522708323590-d24dbb6b0267", "Sunlit high-rise apartment with serene lakefront views and workspace."],
  ["Upper Lake Heritage Bungalow in Bhopal", "Bhopal, Madhya Pradesh", "Lake", 5600, 4.88, 3, 2, 6, "1512917774080-9991f1c4c750", "Breezy lakeside home near Van Vihar with garden veranda."],
  ["Pangong Tso Lakeside Eco Camp", "Pangong, Ladakh", "Lake", 7800, 4.92, 1, 1, 2, "1464822759023-fed622ff2c3b", "Heated luxury glamping overlooking the colour-changing Himalayan lake."],
  ["Loktak Floating Hut Stay", "Moirang, Manipur", "Lake", 4500, 4.91, 1, 1, 2, "1506744038136-46273834b3fb", "Unique phumdi-view eco stay on Northeast India's largest freshwater lake."],

  // Pools & Lux Villas (Lonavala, Karjat, Nashik, Assagao, Panchgani, Mahabaleshwar, Jaipur, Bengaluru)
  ["Sahyadri Infinity Villa in Lonavala", "Lonavala, Maharashtra", "Pools", 14500, 4.94, 4, 4, 8, "1571896349842-33c89424de2d", "Private infinity-pool villa overlooking misty Sahyadri waterfalls."],
  ["Assagao Courtyard Pool Villa", "Assagao, Goa", "Pools", 18500, 4.97, 4, 4, 8, "1600607687920-4e2a09cf159d", "Designer Indo-Portuguese villa with saltwater lap pool and tropical garden."],
  ["Karjat Riverfront Pool Retreat", "Karjat, Maharashtra", "Pools", 11800, 4.91, 3, 3, 6, "1571896349842-33c89424de2d", "Lush farmhouse with private pool, outdoor gazebo, and riverside hammocks."],
  ["Vineyard Pool Estate in Nashik", "Nashik, Maharashtra", "Pools", 10400, 4.93, 3, 3, 6, "1512917774080-9991f1c4c750", "Modern villa surrounded by vineyards with heated pool and tasting deck."],
  ["Panchgani Tableland Pool House", "Panchgani, Maharashtra", "Pools", 13200, 4.92, 4, 3, 8, "1600607687920-4e2a09cf159d", "Valley-edge home with heated pool and strawberry-farm views."],
  ["Mahabaleshwar Forest Villa", "Mahabaleshwar, Maharashtra", "Lux", 15900, 4.95, 4, 4, 8, "1582719478250-c89cae4dc85b", "Luxury glass-walled sanctuary hidden inside evergreen forests."],
  ["Aravalli Luxury Pavilion in Jaipur", "Jaipur, Rajasthan", "Lux", 21000, 4.98, 4, 4, 8, "1564507592333-c60657eea523", "Private heritage pavilion with heated courtyard pool and butler service."],
  ["Nandi Hills Glass Sanctuary", "Chikkaballapur, Karnataka", "Lux", 16400, 4.94, 3, 3, 6, "1512917774080-9991f1c4c750", "Minimalist luxury residence facing Nandi Hills sunrise clouds."],
  ["ECR Sea-Breeze Pool Villa", "Mahabalipuram, Tamil Nadu", "Pools", 12900, 4.90, 3, 3, 6, "1571896349842-33c89424de2d", "Contemporary coastal villa along East Coast Road with private pool."],
  ["Chattarpur Garden Estate in Delhi", "New Delhi, Delhi", "Lux", 19500, 4.93, 4, 4, 8, "1600607687920-4e2a09cf159d", "Quiet gated luxury farmhouse with manicured lawns and pool."],

  // Modern & City Retreats (Mumbai, Bengaluru, Hyderabad, Pune, Kolkata, Chandigarh, Kochi, Ahmedabad)
  ["Bandra Sea-View Minimalist Loft", "Mumbai, Maharashtra", "Modern", 9800, 4.92, 2, 2, 4, "1522708323590-d24dbb6b0267", "Sun-drenched designer apartment in Pali Hill with balcony workspace."],
  ["Indiranagar Tree-Lined Studio", "Bengaluru, Karnataka", "Modern", 4900, 4.90, 1, 1, 2, "1502672260266-1c1ef2d93688", "Quiet contemporary loft walkable to cafes, parks, and metro."],
  ["Jubilee Hills Terrace Penthouse", "Hyderabad, Telangana", "Modern", 8600, 4.93, 3, 2, 6, "1512917774080-9991f1c4c750", "Sleek modern penthouse with private sky deck and city views."],
  ["Koregaon Park Zen Apartment", "Pune, Maharashtra", "Modern", 5200, 4.89, 2, 2, 4, "1522708323590-d24dbb6b0267", "Calm greenery-facing home near Osho Teerth Park."],
  ["Fort Kochi Heritage Loft", "Kochi, Kerala", "Modern", 6400, 4.94, 2, 2, 4, "1502672260266-1c1ef2d93688", "Art-filled spice-quarter apartment with high timber ceilings."],
  ["Ballygunge Courtyard Residence", "Kolkata, West Bengal", "Modern", 5500, 4.88, 2, 2, 4, "1522708323590-d24dbb6b0267", "Warm contemporary flat with vintage bookshelves and morning tea balcony."],
  ["Sector 9 Garden Villa in Chandigarh", "Chandigarh", "Modern", 7200, 4.91, 3, 2, 6, "1512917774080-9991f1c4c750", "Spacious modernist home designed around sunlit courtyards."],
  ["Sindhu Bhavan Design Suite", "Ahmedabad, Gujarat", "Modern", 4700, 4.87, 2, 2, 4, "1502672260266-1c1ef2d93688", "Architectural apartment with artisanal textiles and fast Wi-Fi."],

  // Desert & Heritage Castles (Jaisalmer, Jodhpur, Bikaner, Rann of Kutch, Pushkar, Mandawa, Neemrana, Kumbhalgarh)
  ["Sam Dunes Luxury Desert Camp", "Jaisalmer, Rajasthan", "Desert", 8900, 4.95, 1, 1, 2, "1509316785289-025f5b846b35", "Stargazing Swiss tent in the Thar Desert with folk music and dune safari."],
  ["Rann of Kutch White Desert Bhunga", "Dhordo, Gujarat", "Desert", 6400, 4.92, 1, 1, 2, "1509316785289-025f5b846b35", "Traditional mud-mirror circular hut glowing under full-moon salt flats."],
  ["Blue City Rooftop Haveli in Jodhpur", "Jodhpur, Rajasthan", "Desert", 7200, 4.94, 2, 2, 4, "1564507592333-c60657eea523", "Sandstone haveli facing Mehrangarh Fort from a serene sunset terrace."],
  ["Thar Oasis Dune Villa in Bikaner", "Bikaner, Rajasthan", "Desert", 7900, 4.90, 2, 2, 4, "1509316785289-025f5b846b35", "Private desert retreat with courtyard plunge pool and camel rides."],
  ["Shekhawati Painted Castle in Mandawa", "Mandawa, Rajasthan", "Castles", 14200, 4.93, 3, 3, 6, "1533154683836-84ea7a0bc310", "Fresco-adorned heritage fort suite with royal courtyard hospitality."],
  ["Neemrana Hilltop Fort Suite", "Neemrana, Rajasthan", "Castles", 16800, 4.96, 2, 2, 4, "1533154683836-84ea7a0bc310", "15th-century hillside palace wing with hanging gardens and stepwell views."],
  ["Kumbhalgarh Aravalli Stone Fort", "Kumbhalgarh, Rajasthan", "Castles", 13500, 4.94, 3, 3, 6, "1533154683836-84ea7a0bc310", "Regal stone palace overlooking wildlife sanctuary hills."],
  ["Orchha Riverside Palace Stay", "Orchha, Madhya Pradesh", "Castles", 9800, 4.91, 2, 2, 4, "1564507592333-c60657eea523", "Heritage Bundela-style quarters near Betwa River cenotaphs."],

  // Skiing, Arctic & High-Altitude Himalayas (Gulmarg, Auli, Solang, Manali, Spiti, Leh, Tawang, Ziro, Gangtok, Kalimpong)
  ["Gulmarg Powder Ski Chalet", "Gulmarg, Jammu & Kashmir", "Skiing", 15400, 4.96, 3, 2, 6, "1520984032042-162d526883e0", "Heated pine chalet minutes from the Gulmarg Gondola ski slopes."],
  ["Auli Oakwood Ski Cabin", "Auli, Uttarakhand", "Skiing", 9200, 4.93, 2, 2, 4, "1518780664697-55e3ad937233", "Snow-facing timber lodge with Nanda Devi peak views and fireplace."],
  ["Solang Valley Alpine Lodge", "Manali, Himachal Pradesh", "Skiing", 8400, 4.91, 2, 2, 4, "1542718610-a1d656d1884c", "Cozy winter retreat with snow-meadow views and mountain café."],
  ["Kufri Snow-Pine Chalet", "Shimla, Himachal Pradesh", "Skiing", 7600, 4.89, 2, 2, 4, "1520984032042-162d526883e0", "Warm cedar chalet surrounded by deodar snow trails."],
  ["Spiti Valley Solar Mud House", "Kaza, Himachal Pradesh", "Arctic", 5800, 4.95, 2, 1, 4, "1531366936337-7c912a4589a7", "Passive-solar Himalayan mud home with Milky Way night skies."],
  ["Nubra Valley Starlight Dome", "Hunder, Ladakh", "Arctic", 11200, 4.94, 1, 1, 2, "1531366936337-7c912a4589a7", "Insulated glass-dome stay amid snow-dusted Karakoram peaks."],
  ["Zanskar River Stone Sanctuary", "Padum, Ladakh", "Arctic", 6900, 4.92, 2, 1, 4, "1464822759023-fed622ff2c3b", "Remote high-altitude stone lodge with wood-fired bukhari stove."],
  ["Yumthang Valley Alpine Stay", "Lachung, Sikkim", "Arctic", 7400, 4.93, 2, 2, 4, "1531366936337-7c912a4589a7", "Snow-valley wooden lodge surrounded by rhododendrons and waterfalls."],

  // Camping, Caves, Barns, Islands & Windmills (Ensuring EVERY category has multiple Indian options!)
  ["Cherrapunji Living-Root Eco Camp", "Sohra, Meghalaya", "Camping", 5400, 4.95, 1, 1, 2, "1464822759023-fed622ff2c3b", "Cliffside glamping overlooking Nohkalikai mist and lush canyons."],
  ["Ziro Valley Pine Glamp", "Ziro, Arunachal Pradesh", "Camping", 4800, 4.92, 1, 1, 2, "1449158743715-0a90ebb6d2d8", "Quiet bamboo-and-pine camp amid Apatani rice terraces."],
  ["Tirthan River Trout Camp", "Tirthan Valley, Himachal Pradesh", "Camping", 5200, 4.94, 1, 1, 2, "1506744038136-46273834b3fb", "Riverside canvas tents beside crystal-clear Himalayan waters."],
  ["Pawna Lake Stargazing Camp", "Lonavala, Maharashtra", "Camping", 4200, 4.88, 1, 1, 2, "1500530855697-b586d89ba3ee", "Lakeside dome tents with acoustic guitar evenings and BBQ."],
  ["Mawlynnong Clean Village Cottage", "Mawlynnong, Meghalaya", "Camping", 4600, 4.93, 2, 1, 4, "1520250497591-112f2f40a3f4", "Tranquil Khasi bamboo cottage in Asia's cleanest village."],
  ["Hampi Boulder Cave Villa", "Hampi, Karnataka", "Caves", 6800, 4.94, 2, 2, 4, "1527838832700-5059252407fa", "Architectural stone-and-boulder retreat amid Tungabhadra ruins."],
  ["Ajanta Foothills Basalt Cave Stay", "Aurangabad, Maharashtra", "Caves", 5900, 4.89, 2, 1, 4, "1527838832700-5059252407fa", "Cool carved-stone sanctuary inspired by ancient Deccan rock architecture."],
  ["Lonar Crater Cliffside Retreat", "Buldhana, Maharashtra", "Caves", 5100, 4.87, 2, 1, 4, "1527838832700-5059252407fa", "Quiet basalt lodge overlooking the ancient meteor impact lake."],
  ["Pachmarhi Sandstone Cave Lodge", "Pachmarhi, Madhya Pradesh", "Caves", 5700, 4.90, 2, 2, 4, "1527838832700-5059252407fa", "Satpura forest lodge tucked beside sandstone grottos and cascades."],
  ["Neil Island Coral Lagoon Villa", "Shaheed Dweep, Andaman", "Islands", 9800, 4.95, 2, 2, 4, "1439066615861-d1af74d74000", "Peaceful island bungalow near Bharatpur coral reef."],
  ["Agatti Lagoon Overwater Villa", "Agatti, Lakshadweep", "Islands", 18900, 4.97, 1, 1, 2, "1439066615861-d1af74d74000", "Crystal-clear turquoise lagoon stay with snorkelling and kayak access."],
  ["Majuli River Island Bamboo House", "Majuli, Assam", "Islands", 4100, 4.93, 2, 1, 4, "1520250497591-112f2f40a3f4", "Traditional Mishing-style elevated chang-ghar on the Brahmaputra island."],
  ["Munroe Island Backwater Homestay", "Kollam, Kerala", "Islands", 4700, 4.92, 2, 1, 4, "1515263487990-61b07816b324", "Tiny canal-island home with serene morning canoe tours."],
  ["Diu Fort Sea-Island Villa", "Diu", "Islands", 6900, 4.89, 2, 2, 4, "1499793983690-e29da59ef1c2", "Breezy coastal island house near Nagoa Beach palm groves."],
  ["Punjab Mustard Field Barn Stay", "Hoshiarpur, Punjab", "Barns", 5400, 4.91, 2, 2, 4, "1510798831971-661eb04b3739", "Restored brick-and-timber farm barn with tractor rides and fresh makki roti."],
  ["Kumaon Orchard Barn in Mukteshwar", "Mukteshwar, Uttarakhand", "Barns", 6600, 4.94, 2, 2, 4, "1518780664697-55e3ad937233", "Converted apple-orchard barn with glass sunroom facing Himalayan peaks."],
  ["Karjat Organic Farm Barn", "Karjat, Maharashtra", "Barns", 6100, 4.89, 2, 2, 4, "1449158743715-0a90ebb6d2d8", "Rustic timber barn stay with farm-to-table meals and mango groves."],
  ["Sikkim Cardamom Farm Barn", "Pelling, Sikkim", "Barns", 5200, 4.92, 2, 1, 4, "1542718610-a1d656d1884c", "Warm wooden farmstead overlooking misty Himalayan cardamom terraces."],
  ["Muppandal Windmill Hill Cottage", "Kanyakumari, Tamil Nadu", "Windmills", 5300, 4.88, 2, 2, 4, "1534351590666-13e3e96b5017", "Breezy hilltop cottage surrounded by scenic wind turbines and Western Ghats."],
  ["Jaisalmer Wind-Ridge Eco Villa", "Jaisalmer, Rajasthan", "Windmills", 6800, 4.90, 2, 2, 4, "1534351590666-13e3e96b5017", "Sustainable desert-breeze retreat overlooking golden windmill ridges."],
  ["Satara Chalkewadi Wind-Plateau Stay", "Satara, Maharashtra", "Windmills", 5600, 4.91, 2, 2, 4, "1534351590666-13e3e96b5017", "Cloud-kissed Sahyadri plateau stay near Kaas Valley and windmills."],
  ["Damanjodi Wind-Valley Retreat", "Koraput, Odisha", "Windmills", 4400, 4.86, 2, 1, 4, "1534351590666-13e3e96b5017", "Quiet Eastern Ghats ridge stay with cool breeze and valley views."],

  // Extra Relaxing Nature & Wellness Retreats across India to complete 100
  ["Kabini Riverside Safari Lodge", "Kabini, Karnataka", "Countryside", 13800, 4.96, 2, 2, 4, "1516426122078-c23e76319801", "Tranquil forest lodge on Kabini backwaters with evening nature walks."],
  ["Corbett Sal Forest Villa", "Ramnagar, Uttarakhand", "Countryside", 8900, 4.93, 3, 2, 6, "1510798831971-661eb04b3739", "Peaceful jungle-edge cottage beside Kosi River rapids."],
  ["Ranthambore Heritage Tent Villa", "Sawai Madhopur, Rajasthan", "Camping", 11400, 4.94, 2, 2, 4, "1516426122078-c23e76319801", "Luxury safari tent surrounded by dhok trees and Aravalli hills."],
  ["Kaziranga Tea & Rhino Eco Lodge", "Kaziranga, Assam", "Countryside", 6200, 4.91, 2, 2, 4, "1520250497591-112f2f40a3f4", "Serene Assam-style stilted cottage amidst lush tea gardens."],
  ["Matheran Heritage Veranda Bungalow", "Matheran, Maharashtra", "Countryside", 7100, 4.92, 3, 2, 6, "1449158743715-0a90ebb6d2d8", "Vehicle-free hill-station bungalow wrapped in quiet red-earth forest paths."],
  ["Mount Abu Sunset Rock Villa", "Mount Abu, Rajasthan", "Countryside", 6500, 4.90, 2, 2, 4, "1518780664697-55e3ad937233", "Cool Aravalli hill retreat near Nakki Lake and Toad Rock."],
  ["Shillong Pinewood Attic", "Shillong, Meghalaya", "Countryside", 5600, 4.93, 2, 2, 4, "1542718610-a1d656d1884c", "Cosy Khasi-hills timber home with fireplace and acoustic lounge."],
  ["Kalimpong Orchid Valley House", "Kalimpong, West Bengal", "Countryside", 4900, 4.91, 2, 2, 4, "1510798831971-661eb04b3739", "Relaxing hillside bungalow filled with rare Himalayan orchids."],
  ["Bundi Stepwell Heritage Stay", "Bundi, Rajasthan", "Castles", 5800, 4.89, 2, 2, 4, "1564507592333-c60657eea523", "Blue-walled historic haveli near Taragarh Fort and ancient stepwells."],
  ["Khajuraho Garden Courtyard Villa", "Khajuraho, Madhya Pradesh", "Modern", 5300, 4.90, 2, 2, 4, "1512917774080-9991f1c4c750", "Calm sandstone villa minutes from UNESCO temple gardens."],
  ["Dharamshala Cedar Yoga Loft", "McLeod Ganj, Himachal Pradesh", "Countryside", 4700, 4.94, 2, 1, 4, "1520250497591-112f2f40a3f4", "Peaceful mountain loft with morning meditation deck and valley views."],
  ["Kasol Parvati River Cabin", "Kasol, Himachal Pradesh", "Camping", 4300, 4.89, 1, 1, 2, "1449158743715-0a90ebb6d2d8", "Riverside wooden cabin lulled by the sound of the Parvati River."],
  ["Kasauli Misty Pine Villa", "Kasauli, Himachal Pradesh", "Lux", 11800, 4.95, 3, 3, 6, "1582719478250-c89cae4dc85b", "Sunlit pine-crest villa with glass conservatory and sunset terrace."],
  ["Landour Ivy Cottage", "Mussoorie, Uttarakhand", "Countryside", 8600, 4.96, 2, 2, 4, "1518780664697-55e3ad937233", "Quiet deodar-shaded cottage along Char Dukan walking trails."],
];

// 50 sacred pilgrimage stays across India (all locationValue: "IN", category: "Pilgrimage")
const INDIA_PILGRIMAGE_STAYS: CompactStay[] = [
  ["Kashi Ghat Heritage Stay", "Varanasi, Uttar Pradesh", "Pilgrimage", 3800, 4.96, 2, 2, 4, "1564507592333-c60657eea523", "Serene riverside home a 5-minute walk from Kashi Vishwanath Corridor and Dashashwamedh Ghat."],
  ["Ganga Aarti Retreat in Rishikesh", "Rishikesh, Uttarakhand", "Pilgrimage", 4200, 4.95, 2, 2, 4, "1506744038136-46273834b3fb", "Peaceful ashram-view stay near Triveni Ghat and Parmarth Niketan."],
  ["Har Ki Pauri Courtyard Stay", "Haridwar, Uttarakhand", "Pilgrimage", 3400, 4.91, 2, 2, 4, "1515263487990-61b07816b324", "Clean family stay steps from Har Ki Pauri evening Ganga Aarti."],
  ["Kedarnath Valley Stone Lodge", "Guptkashi, Uttarakhand", "Pilgrimage", 4900, 4.93, 2, 1, 4, "1464822759023-fed622ff2c3b", "Warm Himalayan base lodge on the Kedarnath Dham yatra route."],
  ["Badrinath Alaknanda View Stay", "Badrinath, Uttarakhand", "Pilgrimage", 5200, 4.94, 2, 2, 4, "1531366936337-7c912a4589a7", "Heated mountain guest stay near Badrinath Temple and Tapt Kund."],
  ["Gangotri Pine Sanctuary", "Harsil, Uttarakhand", "Pilgrimage", 4600, 4.92, 2, 1, 4, "1518780664697-55e3ad937233", "Tranquil Bhagirathi riverside lodge en route to Gangotri Dham."],
  ["Yamunotri Mountain Homestay", "Barkot, Uttarakhand", "Pilgrimage", 3900, 4.89, 2, 1, 4, "1449158743715-0a90ebb6d2d8", "Welcoming hill stay for families embarking on the Yamunotri pilgrimage."],
  ["Tirumala Hills Serenity Villa", "Tirupati, Andhra Pradesh", "Pilgrimage", 4500, 4.94, 3, 2, 6, "1512917774080-9991f1c4c750", "Spacious family home near Tirumala foothills with peaceful prayer corner."],
  ["Sai Darshan Courtyard in Shirdi", "Shirdi, Maharashtra", "Pilgrimage", 3200, 4.92, 2, 2, 4, "1522708323590-d24dbb6b0267", "Calm family-friendly stay 400m from Shri Sai Baba Samadhi Mandir."],
  ["Golden Temple Heritage Haveli", "Amritsar, Punjab", "Pilgrimage", 4400, 4.97, 2, 2, 4, "1564507592333-c60657eea523", "Walkable heritage suite minutes from Sri Harmandir Sahib."],
  ["Trikuta View Stay in Katra", "Katra, Jammu & Kashmir", "Pilgrimage", 3600, 4.91, 2, 2, 4, "1520984032042-162d526883e0", "Restful family stay at the base of the Vaishno Devi Yatra."],
  ["Jagannath Mandir Breeze Stay", "Puri, Odisha", "Pilgrimage", 3500, 4.90, 2, 2, 4, "1499793983690-e29da59ef1c2", "Clean coastal guest home near Shri Jagannath Temple."],
  ["Gomti Ghat Sanctuary in Dwarka", "Dwarka, Gujarat", "Pilgrimage", 3900, 4.92, 2, 2, 4, "1507525428034-b723cf961d3e", "Peaceful stay overlooking Gomti River near Dwarkadhish Temple."],
  ["Somnath Sea-Temple Retreat", "Veraval, Gujarat", "Pilgrimage", 4100, 4.93, 2, 2, 4, "1499793983690-e29da59ef1c2", "Tranquil coastal stay minutes from Somnath Jyotirlinga."],
  ["Rameshwaram Sacred Island Stay", "Rameswaram, Tamil Nadu", "Pilgrimage", 3700, 4.91, 2, 2, 4, "1439066615861-d1af74d74000", "Quiet family residence near Ramanathaswamy Temple and Agni Theertham."],
  ["Meenakshi Courtyard in Madurai", "Madurai, Tamil Nadu", "Pilgrimage", 3600, 4.92, 2, 2, 4, "1522708323590-d24dbb6b0267", "Traditional Chettinad-style home near Meenakshi Amman Temple."],
  ["Triveni Sangam Sunrise Stay", "Kanyakumari, Tamil Nadu", "Pilgrimage", 3800, 4.90, 2, 2, 4, "1507525428034-b723cf961d3e", "Ocean-view stay near Bhagavathy Amman Temple and Vivekananda Rock."],
  ["Mahabodhi Peace Retreat", "Bodh Gaya, Bihar", "Pilgrimage", 3500, 4.95, 2, 2, 4, "1520250497591-112f2f40a3f4", "Meditative garden stay walking distance from the Mahabodhi Temple."],
  ["Dargah Courtyard Heritage Stay", "Ajmer, Rajasthan", "Pilgrimage", 3300, 4.89, 2, 2, 4, "1564507592333-c60657eea523", "Welcoming historic guest home near Ajmer Sharif Dargah and Ana Sagar."],
  ["Brahma Sarovar Stay in Pushkar", "Pushkar, Rajasthan", "Pilgrimage", 4100, 4.93, 2, 2, 4, "1509316785289-025f5b846b35", "Peaceful whitewashed haveli beside Pushkar Lake and Brahma Temple."],
  ["Yamuna Bank Stay in Mathura", "Mathura, Uttar Pradesh", "Pilgrimage", 3100, 4.90, 2, 2, 4, "1515263487990-61b07816b324", "Clean family home near Shri Krishna Janmabhoomi and Vishram Ghat."],
  ["Banke Bihari Serenity Home", "Vrindavan, Uttar Pradesh", "Pilgrimage", 3400, 4.94, 2, 2, 4, "1522708323590-d24dbb6b0267", "Calm devotional stay near Prem Mandir and Banke Bihari Temple."],
  ["Saryu Ghat Retreat in Ayodhya", "Ayodhya, Uttar Pradesh", "Pilgrimage", 4200, 4.96, 2, 2, 4, "1564507592333-c60657eea523", "Peaceful newly-built suite near Ram Janmabhoomi and Saryu Ghat."],
  ["Sangam Ghat Courtyard in Prayagraj", "Prayagraj, Uttar Pradesh", "Pilgrimage", 3500, 4.91, 2, 2, 4, "1515263487990-61b07816b324", "Spacious family home near Triveni Sangam."],
  ["Mahakal Corridor Stay in Ujjain", "Ujjain, Madhya Pradesh", "Pilgrimage", 3600, 4.94, 2, 2, 4, "1564507592333-c60657eea523", "Restful stay minutes from Mahakaleshwar Jyotirlinga and Shipra Ghat."],
  ["Narmada River Island Stay", "Omkareshwar, Madhya Pradesh", "Pilgrimage", 3400, 4.91, 2, 1, 4, "1506744038136-46273834b3fb", "Serene Narmada-facing stay near Omkareshwar Jyotirlinga."],
  ["Godavari Brahmagiri Retreat", "Trimbakeshwar, Maharashtra", "Pilgrimage", 3800, 4.90, 2, 2, 4, "1510798831971-661eb04b3739", "Green Sahyadri-foothill stay near Trimbakeshwar Jyotirlinga."],
  ["Chandrabhaga Bhakti Stay", "Pandharpur, Maharashtra", "Pilgrimage", 2900, 4.88, 2, 1, 4, "1522708323590-d24dbb6b0267", "Simple, spotless family stay near Vitthal Rukmini Mandir."],
  ["Mahalaxmi Heritage Stay", "Kolhapur, Maharashtra", "Pilgrimage", 3400, 4.91, 2, 2, 4, "1512917774080-9991f1c4c750", "Warm Kolhapuri residence near Ambabai Mahalaxmi Temple."],
  ["Shani Dev Serenity Stay", "Shani Shingnapur, Maharashtra", "Pilgrimage", 2800, 4.87, 2, 1, 4, "1510798831971-661eb04b3739", "Clean village guest house minutes from Shani Shingnapur shrine."],
  ["Shatrunjaya Hill Stay in Palitana", "Palitana, Gujarat", "Pilgrimage", 3600, 4.93, 2, 2, 4, "1464822759023-fed622ff2c3b", "Quiet Jain-pilgrim base stay at the foot of Shatrunjaya temples."],
  ["Dilwara Marble Sanctuary", "Mount Abu, Rajasthan", "Pilgrimage", 4800, 4.94, 2, 2, 4, "1518780664697-55e3ad937233", "Cool hill-station villa near the exquisite Dilwara Jain Temples."],
  ["Ranakpur Marble Valley Stay", "Ranakpur, Rajasthan", "Pilgrimage", 5100, 4.92, 2, 2, 4, "1564507592333-c60657eea523", "Tranquil Aravalli stay minutes from the Ranakpur Chaumukha Temple."],
  ["Vindhyagiri Heritage Stay", "Shravanabelagola, Karnataka", "Pilgrimage", 3200, 4.90, 2, 1, 4, "1510798831971-661eb04b3739", "Peaceful stay near Gommateshwara Bahubali hill steps."],
  ["Tunga River Matha Retreat", "Sringeri, Karnataka", "Pilgrimage", 3700, 4.95, 2, 2, 4, "1506744038136-46273834b3fb", "Lush Malnad riverside home near Sringeri Sharada Peetham."],
  ["Sri Krishna Courtyard in Udupi", "Udupi, Karnataka", "Pilgrimage", 3500, 4.93, 2, 2, 4, "1522708323590-d24dbb6b0267", "Spotless coastal stay near Udupi Sri Krishna Matha and Malpe."],
  ["Kumaradhara Forest Stay", "Kukke Subramanya, Karnataka", "Pilgrimage", 3800, 4.91, 2, 2, 4, "1449158743715-0a90ebb6d2d8", "Serene Western Ghats stay near Kukke Subramanya Temple."],
  ["Netravati Valley Stay", "Dharmasthala, Karnataka", "Pilgrimage", 3400, 4.90, 2, 2, 4, "1510798831971-661eb04b3739", "Peaceful guest house near Sri Manjunatha Swamy Temple."],
  ["Pamba River Base Stay", "Pathanamthitta, Kerala", "Pilgrimage", 3600, 4.91, 2, 2, 4, "1520250497591-112f2f40a3f4", "Quiet greenery-surrounded stay for Sabarimala pilgrims."],
  ["Guruvayur Temple Courtyard", "Guruvayur, Kerala", "Pilgrimage", 3500, 4.93, 2, 2, 4, "1522708323590-d24dbb6b0267", "Traditional Kerala illam stay walking distance from Guruvayurappan Temple."],
  ["Temple City Silk Stay", "Kanchipuram, Tamil Nadu", "Pilgrimage", 3300, 4.90, 2, 2, 4, "1512917774080-9991f1c4c750", "Calm home near Ekambareswarar and Kamakshi Amman Temples."],
  ["Nataraja Courtyard in Chidambaram", "Chidambaram, Tamil Nadu", "Pilgrimage", 3400, 4.89, 2, 2, 4, "1522708323590-d24dbb6b0267", "Restful stay minutes from Thillai Nataraja Temple."],
  ["Brihadeeswarar Heritage Stay", "Thanjavur, Tamil Nadu", "Pilgrimage", 3900, 4.94, 2, 2, 4, "1564507592333-c60657eea523", "Chola-inspired courtyard home near the Great Living Chola Temple."],
  ["Velankanni Coastal Basilica Stay", "Velankanni, Tamil Nadu", "Pilgrimage", 3200, 4.91, 2, 2, 4, "1499793983690-e29da59ef1c2", "Peaceful seaside stay near Basilica of Our Lady of Good Health."],
  ["Old Goa Heritage Sanctuary", "Old Goa, Goa", "Pilgrimage", 5400, 4.93, 2, 2, 4, "1512917774080-9991f1c4c750", "Quiet Portuguese-era home near Basilica of Bom Jesus and Se Cathedral."],
  ["Nilachal Hill Stay in Guwahati", "Guwahati, Assam", "Pilgrimage", 3800, 4.92, 2, 2, 4, "1520250497591-112f2f40a3f4", "Peaceful Brahmaputra-view stay below Kamakhya Temple."],
  ["Dakshineswar Hooghly Retreat", "Kolkata, West Bengal", "Pilgrimage", 3500, 4.91, 2, 2, 4, "1515263487990-61b07816b324", "Quiet riverside apartment near Dakshineswar Kali Temple and Belur Math."],
  ["Baidyanath Dham Family Stay", "Deoghar, Jharkhand", "Pilgrimage", 3100, 4.89, 2, 2, 4, "1522708323590-d24dbb6b0267", "Clean, welcoming home minutes from Baba Baidyanath Jyotirlinga."],
  ["Lidder River Yatra Lodge", "Pahalgam, Jammu & Kashmir", "Pilgrimage", 5800, 4.94, 2, 2, 4, "1506744038136-46273834b3fb", "Scenic pine-valley base lodge for the Amarnath Yatra."],
  ["Tawang Monastery Ridge Stay", "Tawang, Arunachal Pradesh", "Pilgrimage", 4900, 4.95, 2, 1, 4, "1531366936337-7c912a4589a7", "Serene Himalayan wooden stay overlooking the 400-year-old Tawang Monastery."],
];

const photoMap = indiaPhotos as Record<string, string>;

function mapStay(
  stay: CompactStay,
  index: number,
  prefix: string,
  section: DemoListing["section"]
): DemoListing {
  const [
    title,
    city,
    category,
    price,
    rating,
    roomCount,
    bathroomCount,
    guestCount,
    photoId,
    description,
  ] = stay;
  const img =
    photoMap[title] ||
    `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=900&q=80`;

  return {
    id: `${prefix}-${index + 1}`,
    title,
    description: `${description} (${city}, India)`,
    imageSrc: img,
    images: [img],
    listingType: "Homes",
    createdAt: new Date(Date.UTC(2025, 11, 1) - index * 3600000).toISOString(),
    category,
    roomCount,
    bathroomCount,
    guestCount,
    locationValue: "IN",
    userId: "demo-host-1",
    price,
    rating,
    isGuestFavourite: rating >= 4.93,
    section,
  };
}

export const INDIA_EXPANDED_LISTINGS: DemoListing[] = [
  ...INDIA_HOLIDAY_STAYS.map((s, idx) => mapStay(s, idx, "demo-in", "india")),
  ...INDIA_PILGRIMAGE_STAYS.map((s, idx) =>
    mapStay(s, idx, "demo-pil", "pilgrimage")
  ),
];
