require("dotenv").config({ path: "./.env.local" });
const mongoose = require("mongoose");

const BookSchema = new mongoose.Schema({
  titre: String,
  auteur: String,
  description: String,
  coverImage: String,
  stock: Number,
  isExternal: Boolean,
  apiId: String,
  categorie: String,
  classification: String,
  type: String,
  contenu: String,
});
const Book = mongoose.models.Book || mongoose.model("Book", BookSchema);

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to DB");
  
  const response = await fetch("https://gutendex.com/books/?sort=popular&languages=fr");
  const data = await response.json();
  let count = 0;
  
  for (const b of data.results) {
    const textUrl = b.formats["text/plain; charset=utf-8"] || b.formats["text/plain; charset=iso-8859-1"] || b.formats["text/plain"];
    const coverImage = b.formats["image/jpeg"];
    if (!textUrl) continue;
    
    const exists = await Book.findOne({ apiId: `gutenberg-${b.id}` });
    if (exists && exists.contenu && exists.contenu.length > 100) {
      console.log(`Skipping ${b.title} (already complete)`);
      continue;
    }
    
    console.log(`Downloading ${b.title}...`);
    try {
      const textRes = await fetch(textUrl);
      const textContent = await textRes.text();
      const description = textContent.substring(0, 500).replace(/\n/g, " ") + "...";
      
      let categorie = "Littérature Classique";
      let classification = "Roman";
      
      if (exists) {
        exists.contenu = textContent;
        exists.description = exists.description || description;
        await exists.save();
        console.log(`Updated ${b.title}`);
      } else {
        await Book.create({
          titre: b.title,
          auteur: b.authors[0]?.name?.replace(/, /g, " ") || "Inconnu",
          description: description,
          coverImage: coverImage || "",
          stock: 999,
          isExternal: true,
          apiId: `gutenberg-${b.id}`,
          categorie,
          classification,
          type: "Ebook",
          contenu: textContent,
        });
        console.log(`Created ${b.title}`);
      }
      count++;
      if (count >= 10) break; // Fetch 10 guaranteed texts
    } catch (e) {
      console.error(`Failed ${b.title}`, e);
    }
  }
  console.log(`Done! Imported/Updated ${count} books.`);
  process.exit(0);
}
seed();
