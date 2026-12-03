-- El catálogo pasa de lib/data.ts a la base de datos.
--
-- La tabla nace VACÍA a propósito: el contenido lo escribe la semilla
-- (prisma/seed.ts → seedCatalog), que lee lib/data.ts y lib/experience-details.ts
-- y hace upsert por id. Así la migración no duplica 800 líneas de texto
-- y la semilla se puede volver a correr sin romper nada.

-- CreateTable
CREATE TABLE "catalog_experience" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "nameEs" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "booking" TEXT NOT NULL,
    "priceUsd" INTEGER,
    "durationHours" INTEGER NOT NULL,
    "maxPeople" INTEGER NOT NULL,
    "weekdays" INTEGER[],
    "image" TEXT NOT NULL,
    "imageAltEs" TEXT NOT NULL,
    "imageAltEn" TEXT NOT NULL,
    "tagEs" TEXT,
    "tagEn" TEXT,
    "descriptionEs" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "highlightsEs" TEXT[],
    "highlightsEn" TEXT[],
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "transportIncluded" BOOLEAN NOT NULL DEFAULT false,
    "replacedBy" TEXT,
    "position" INTEGER NOT NULL,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_experience_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "catalog_experience_hidden_position_idx" ON "catalog_experience"("hidden", "position");
