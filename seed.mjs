import "dotenv/config";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Credenciales del administrador. En produccion define ADMIN_EMAIL y
// ADMIN_PASSWORD en el archivo .env antes de ejecutar la semilla.
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@cineprivado.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const SAMPLE_VIDEOS = [
  {
    title: "Big Buck Bunny — Corto animado completo",
    description:
      "Corto de animacion de codigo abierto de Blender Foundation. Un conejo gigante y bonachon se cansa de las bromas de los animales del bosque.",
    youtubeId: "aqz-KE-bpKQ",
    category: "Animacion",
  },
  {
    title: "Sintel — Fantasia y aventura",
    description:
      "Una joven busca al dragon que una vez rescato. Cortometraje de fantasia de Blender Studio.",
    youtubeId: "1La4QzGeaaQ",
    category: "Peliculas",
  },
  {
    title: "Tears of Steel — Ciencia ficcion",
    description:
      "Cuarenta años despues de una ruptura en Amsterdam, un grupo de cientificos recrea el momento para salvar al mundo de los robots.",
    youtubeId: "WhWc3b3KhnY",
    category: "Ciencia ficcion",
  },
  {
    title: "Elephants Dream — Surrealismo digital",
    description:
      "Proog y Emo exploran una maquina infinita y extraña. El primer cortometraje de codigo abierto de la historia.",
    youtubeId: "R6MlUcmOul8",
    category: "Animacion",
  },
  {
    title: "Big Buck Bunny 4K — Version remasterizada",
    description:
      "La version 4K del clasico de Blender. Humor, animacion de calidad y una banda sonora inolvidable.",
    youtubeId: "YE7VzlLtp-4",
    category: "Animacion",
  },
  {
    title: "Sintel — Trailer oficial",
    description:
      "Trailer oficial del cortometraje de fantasia Sintel, de Blender Studio.",
    youtubeId: "eRsGy_F2vJw",
    category: "Peliculas",
  },
];

async function main() {
  // 1) Usuario administrador
  const existing = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [ADMIN_EMAIL]
  );

  if (existing.rows.length === 0) {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_active, subscription_months)
       VALUES ($1, $2, $3, 'admin', true, 12)`,
      ["Administrador", ADMIN_EMAIL, hash]
    );
    console.log(`Admin creado: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  } else {
    console.log("El administrador ya existe, se omite la creacion.");
  }

  // 2) Videos de ejemplo
  for (const video of SAMPLE_VIDEOS) {
    const found = await pool.query(
      "SELECT id FROM videos WHERE youtube_id = $1",
      [video.youtubeId]
    );
    if (found.rows.length === 0) {
      await pool.query(
        `INSERT INTO videos (title, description, youtube_id, category, is_active)
         VALUES ($1, $2, $3, $4, true)`,
        [video.title, video.description, video.youtubeId, video.category]
      );
      console.log(`Video agregado: ${video.title}`);
    }
  }

  console.log("Semilla completada.");
}

main()
  .catch((err) => {
    console.error("Error en la semilla:", err);
    process.exit(1);
  })
  .finally(() => pool.end());
