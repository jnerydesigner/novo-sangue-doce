CREATE TABLE "advertisements" (
  "id" UUID NOT NULL,
  "placement" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "image_url" TEXT,
  "button_text" TEXT NOT NULL DEFAULT 'Saiba mais',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "short_link_id" UUID NOT NULL,
  CONSTRAINT "advertisements_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "advertisements_short_link_id_fkey" FOREIGN KEY ("short_link_id") REFERENCES "short_links"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "advertisements_placement_key" ON "advertisements"("placement");
