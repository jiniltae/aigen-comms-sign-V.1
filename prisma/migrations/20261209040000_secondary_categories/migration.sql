-- Preserve existing project categories as primary categories.
-- Secondary categories are optional and empty for all existing projects.
ALTER TABLE "Project"
ADD COLUMN IF NOT EXISTS "secondaryCategories" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE INDEX IF NOT EXISTS "Project_secondaryCategories_gin_idx"
ON "Project" USING GIN ("secondaryCategories");
