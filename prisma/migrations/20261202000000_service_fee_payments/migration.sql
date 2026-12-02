-- Cuotas mensuales del sitio: control interno de /admin/pagos.

-- CreateEnum
CREATE TYPE "ServiceFeeConcept" AS ENUM ('DESARROLLO', 'HOSTING');

-- CreateTable
CREATE TABLE "service_fee_payments" (
    "id" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "concept" "ServiceFeeConcept" NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "paidAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "markedBy" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "service_fee_payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "service_fee_payments_month_concept_key" ON "service_fee_payments"("month", "concept");

-- Punto de partida (confirmado por el cliente el 2 de diciembre de 2026):
--   octubre 2026    pagadas las dos cuotas.
--   noviembre 2026  pagada la licencia de Netlify y la base de datos; el
--                   desarrollo ($40) sigue pendiente.
-- La fecha exacta de esos pagos no se conoce, por eso "paidAt" va en NULL.
INSERT INTO "service_fee_payments" ("id", "month", "concept", "amountCents", "paidAt", "note")
VALUES
    ('inicio_2026_10_desarrollo', '2026-10', 'DESARROLLO', 4000, NULL, 'Pago anterior al control'),
    ('inicio_2026_10_hosting', '2026-10', 'HOSTING', 1800, NULL, 'Pago anterior al control'),
    ('inicio_2026_11_hosting', '2026-11', 'HOSTING', 1800, NULL, 'Pago anterior al control')
ON CONFLICT ("month", "concept") DO NOTHING;
