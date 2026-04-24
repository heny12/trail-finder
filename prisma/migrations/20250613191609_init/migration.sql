-- CreateTable
CREATE TABLE "Trail" (
    "id" SERIAL NOT NULL,
    "gid" TEXT,
    "status" TEXT,
    "url" TEXT,
    "name" TEXT,
    "description" TEXT,
    "comments" TEXT,
    "trailType" TEXT,
    "length" DOUBLE PRECISION,
    "elevation" DOUBLE PRECISION,
    "geometry" geometry(Geometry, 4326) NOT NULL,
    "petsAllowed" BOOLEAN NOT NULL DEFAULT false,
    "surface" TEXT,
    "condition" TEXT,
    "primaryUse" TEXT,
    "hike" BOOLEAN NOT NULL DEFAULT false,
    "bike" BOOLEAN NOT NULL DEFAULT false,
    "ebike" BOOLEAN NOT NULL DEFAULT false,
    "fourWheelDrive" BOOLEAN NOT NULL DEFAULT false,
    "atv" BOOLEAN NOT NULL DEFAULT false,
    "motorcycle" BOOLEAN NOT NULL DEFAULT false,
    "crossCountrySki" BOOLEAN NOT NULL DEFAULT false,
    "packAndSaddle" BOOLEAN NOT NULL DEFAULT false,
    "snowshoe" BOOLEAN NOT NULL DEFAULT false,
    "snowmobile" BOOLEAN NOT NULL DEFAULT false,
    "dogSled" BOOLEAN NOT NULL DEFAULT false,
    "managementAgency" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Trail_gid_key" ON "Trail"("gid");

-- CreateIndex
CREATE UNIQUE INDEX "Trail_gid_name_key" ON "Trail"("gid", "name");
