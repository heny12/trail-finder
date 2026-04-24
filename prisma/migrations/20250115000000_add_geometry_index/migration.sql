-- CreateIndex
CREATE INDEX "Trail_geometry_idx" ON "Trail" USING GIST (geometry); 