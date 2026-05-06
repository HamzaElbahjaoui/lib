import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Book from "@/models/Book";

export async function GET() {
  await dbConnect();

  const sampleBooks = [
    {
      titre: "Les Misérables - Tome 1 : Fantine",
      auteur: "Victor Hugo",
      isbn: "978-2070409228",
      description: "L'histoire de Jean Valjean, un ancien forçat qui cherche à se racheter, et de Fantine, une mère prête à tout pour sauver sa fille Cosette. Une fresque sociale et philosophique majeure du XIXe siècle.",
      coverImage: "https://books.google.com/books/content?id=bTgyDwAAQBAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
      stock: 10,
      isExternal: false,
      categorie: "Littérature Classique",
      classification: "Roman Social",
      type: "Ebook",
      contenu: `Livre Premier - Un Juste\n\nChapitre I - M. Myriel\n\nEn 1815, M. Charles-François-Bienvenu Myriel était évêque de Digne. C'était un vieillard d'environ soixante-quinze ans ; il occupait le siège de Digne depuis 1806.\n\nQuoique ce détail ne touche en aucune manière au fond même de ce que nous avons à raconter, il n'est peut-être pas inutile, ne fût-ce que pour être exact en tout, d'indiquer ici les bruits et les propos qui avaient couru sur son compte au moment où il était arrivé dans le diocèse.\n\nIl y a des hommes qui tirent de tout un motif d'orgueil ; il y en a qui trouvent en tout matière à modestie. M. Myriel était du nombre de ces derniers.`
    },
    {
      titre: "Le Prince",
      auteur: "Nicolas Machiavel",
      isbn: "978-2081273948",
      description: "Le traité politique révolutionnaire sur l'art de gouverner et de conserver le pouvoir. Un incontournable de la philosophie politique.",
      coverImage: "https://books.google.com/books/content?id=m6hZAAAAMAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
      stock: 5,
      isExternal: false,
      categorie: "Essais & Philosophie",
      classification: "Traité Politique",
      type: "Ebook",
      contenu: `Chapitre I - Combien de sortes de principautés il y a, et par quels moyens on peut les acquérir.\n\nTous les États, toutes les dominations qui ont tenu et tiennent encore les hommes sous leur empire, ont été et sont ou des républiques ou des principautés.\n\nLes principautés sont ou héréditaires, ou nouvelles. Les héréditaires sont celles qui ont été longtemps possédées par la famille de leur prince.\n\nLes nouvelles sont ou tout à fait nouvelles, comme fut Milan pour Francesco Sforza, ou elles sont comme des membres ajoutés à l'État héréditaire du prince qui les a acquises.`
    },
    {
      titre: "L'Origine des espèces",
      auteur: "Charles Darwin",
      isbn: "978-2081220058",
      description: "L'ouvrage scientifique fondamental posant les bases de la théorie de l'évolution par la sélection naturelle.",
      coverImage: "https://books.google.com/books/content?id=a64ZAAAAYAAJ&printsec=frontcover&img=1&zoom=1&source=gbs_api",
      stock: 3,
      isExternal: false,
      categorie: "Science & Découverte",
      classification: "Biologie",
      type: "Ebook",
      contenu: `Introduction\n\nEn considérant l'origine des espèces, il est tout à fait concevable qu'un naturaliste, réfléchissant sur les affinités mutuelles des êtres organisés, sur leurs rapports embryologiques, leur distribution géographique, leur succession géologique et d'autres faits analogues, en arrive à la conclusion que chaque espèce n'a pas été créée indépendamment, mais descend, comme les variétés, d'autres espèces.\n\nNéanmoins, une telle conclusion, bien que fondée, ne serait pas satisfaisante jusqu'à ce qu'il puisse être montré comment les innombrables espèces habitant ce monde ont été modifiées.`
    }
  ];

  try {
    // Éviter les doublons
    for (const b of sampleBooks) {
      const exists = await Book.findOne({ titre: b.titre });
      if (!exists) {
        await Book.create(b);
      }
    }
    return NextResponse.json({ message: "Livres classiques ajoutés avec succès à la base de données !" });
  } catch (error: any) {
    return NextResponse.json({ message: "Erreur lors de l'import", error: error.message }, { status: 500 });
  }
}
