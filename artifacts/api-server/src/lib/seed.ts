import { db, menuCategoriesTable, menuItemsTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { logger } from "./logger";

const SEED_DATA = [
  {
    name: "Rolls",
    description: "Handcrafted maki rolls — classic and specialty",
    imagePath: "/rolls.png",
    displayOrder: 0,
    items: [
      { name: "Dragon Roll", description: "Shrimp tempura, avocado, topped with thinly sliced avocado", price: "$16", displayOrder: 0 },
      { name: "Rainbow Roll", description: "Crab, cucumber, topped with assorted sashimi", price: "$18", displayOrder: 1 },
      { name: "Spicy Tuna Roll", description: "Tuna, spicy mayo, cucumber", price: "$14", displayOrder: 2 },
      { name: "California Roll", description: "Crab, avocado, cucumber", price: "$12", displayOrder: 3 },
      { name: "Spider Roll", description: "Soft shell crab, avocado, cucumber, tobiko", price: "$17", displayOrder: 4 },
      { name: "Tiger Roll", description: "Shrimp, avocado, topped with spicy mayo and tobiko", price: "$17", displayOrder: 5 },
      { name: "Volcano Roll", description: "Crab, cucumber, baked scallop on top with spicy sauce", price: "$19", displayOrder: 6 },
      { name: "Caterpillar Roll", description: "Eel, cucumber, topped with avocado", price: "$18", displayOrder: 7 },
    ],
  },
  {
    name: "Nigiri & Sashimi",
    description: "Fresh fish over seasoned rice, or sliced on their own",
    imagePath: "/nigiri.png",
    displayOrder: 1,
    items: [
      { name: "Salmon Nigiri", description: "2 pcs — Atlantic salmon over pressed rice", price: "$8", displayOrder: 0 },
      { name: "Tuna Nigiri", description: "2 pcs — Bluefin tuna over pressed rice", price: "$9", displayOrder: 1 },
      { name: "Yellowtail Nigiri", description: "2 pcs — Hamachi over pressed rice", price: "$9", displayOrder: 2 },
      { name: "Ebi Nigiri", description: "2 pcs — Sweet shrimp over pressed rice", price: "$8", displayOrder: 3 },
      { name: "Unagi Nigiri", description: "2 pcs — Grilled freshwater eel with sweet glaze", price: "$11", displayOrder: 4 },
      { name: "Salmon Sashimi", description: "5 pcs — Premium Atlantic salmon", price: "$16", displayOrder: 5 },
      { name: "Tuna Sashimi", description: "5 pcs — Bluefin tuna", price: "$18", displayOrder: 6 },
      { name: "Yellowtail Sashimi", description: "5 pcs — Fresh hamachi", price: "$17", displayOrder: 7 },
    ],
  },
  {
    name: "Appetizers",
    description: "Small plates and starters to begin your meal",
    imagePath: "/appetizers.png",
    displayOrder: 2,
    items: [
      { name: "Edamame", description: "Steamed salted soybeans", price: "$6", displayOrder: 0 },
      { name: "Miso Soup", description: "Traditional dashi broth with tofu and seaweed", price: "$4", displayOrder: 1 },
      { name: "Gyoza", description: "6 pcs — Pan-fried pork and vegetable dumplings", price: "$9", displayOrder: 2 },
      { name: "Takoyaki", description: "6 pcs — Octopus balls with bonito flakes", price: "$10", displayOrder: 3 },
      { name: "Agedashi Tofu", description: "Lightly fried tofu in dashi broth", price: "$8", displayOrder: 4 },
      { name: "Karaage", description: "Japanese fried chicken with kewpie mayo", price: "$11", displayOrder: 5 },
      { name: "Ebi Tempura", description: "5 pcs — Crispy shrimp tempura with dipping sauce", price: "$13", displayOrder: 6 },
      { name: "Sunomono", description: "Cucumber and crab salad in rice vinegar dressing", price: "$7", displayOrder: 7 },
    ],
  },
  {
    name: "Drinks",
    description: "Hot, cold, and spirited beverages",
    imagePath: "/drinks.png",
    displayOrder: 3,
    items: [
      { name: "Green Tea", description: "Hot — Traditional Japanese sencha", price: "$3", displayOrder: 0 },
      { name: "Sake", description: "Hot or cold — Premium junmai", price: "$8", displayOrder: 1 },
      { name: "Japanese Beer", description: "Sapporo or Asahi", price: "$7", displayOrder: 2 },
      { name: "Ramune Soda", description: "Classic marble soda", price: "$4", displayOrder: 3 },
      { name: "Mango Lemonade", description: "House-made refreshing drink", price: "$5", displayOrder: 4 },
      { name: "Yuzu Lemonade", description: "Refreshing yuzu citrus drink", price: "$5", displayOrder: 5 },
      { name: "Matcha Latte", description: "Ceremonial grade matcha with steamed oat milk", price: "$6", displayOrder: 6 },
      { name: "Plum Wine", description: "Sweet Japanese umeshu on the rocks", price: "$9", displayOrder: 7 },
    ],
  },
];

export async function seedIfEmpty() {
  const [{ value: categoryCount }] = await db
    .select({ value: count() })
    .from(menuCategoriesTable);

  if (Number(categoryCount) > 0) {
    logger.info("Database already seeded — skipping");
    return;
  }

  logger.info("Seeding menu data...");

  for (const cat of SEED_DATA) {
    const [inserted] = await db
      .insert(menuCategoriesTable)
      .values({
        name: cat.name,
        description: cat.description,
        imagePath: cat.imagePath,
        displayOrder: cat.displayOrder,
      })
      .returning();

    await db.insert(menuItemsTable).values(
      cat.items.map((item) => ({
        categoryId: inserted.id,
        name: item.name,
        description: item.description,
        price: item.price,
        displayOrder: item.displayOrder,
      }))
    );
  }

  logger.info("Menu seeded successfully");
}
