-- CreateEnum
CREATE TYPE "public"."ROLE" AS ENUM ('ADMIN', 'USER');

-- CreateEnum
CREATE TYPE "public"."USER_STATUS" AS ENUM ('EN_ATTENTE', 'ACTIF', 'REJETE');

-- CreateEnum
CREATE TYPE "public"."TYPE_PROGRAMME" AS ENUM ('ADMINISTRATION_COORDINATION', 'DEVELOPPEMENT_ECONOMIE_SOCIAL', 'SANTE');

-- CreateEnum
CREATE TYPE "public"."STATUT_PROGRAMME" AS ENUM ('EN_ATTENTE', 'APPROUVE', 'REJETE');

-- CreateEnum
CREATE TYPE "public"."TYPE_COMPTE" AS ENUM ('RECETTE', 'DEPENSE');

-- CreateEnum
CREATE TYPE "public"."TYPE_SECTION" AS ENUM ('FONCTIONNEMENT', 'INVESTISSEMENT');

-- CreateEnum
CREATE TYPE "public"."UNITE_TYPE" AS ENUM ('NOMBRE', 'POURCENTAGE');

-- CreateTable
CREATE TABLE "public"."utilisateur" (
    "id" TEXT NOT NULL,
    "nomComplet" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "motDePasse" TEXT NOT NULL,
    "role" "public"."ROLE" NOT NULL DEFAULT 'USER',
    "statut" "public"."USER_STATUS" NOT NULL DEFAULT 'EN_ATTENTE',
    "communeId" TEXT,
    "photoUrl" TEXT,
    "telephone" TEXT,
    "resetCode" TEXT,
    "resetCodeExpiresAt" TIMESTAMP(3),
    "activationCode" TEXT,
    "activationCodeExpiresAt" TIMESTAMP(3),
    "isBlocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."activity_log" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."district" (
    "id" TEXT NOT NULL,
    "nomDistrict" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "district_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."commune" (
    "id" TEXT NOT NULL,
    "nomCommune" TEXT NOT NULL,
    "districtId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "commune_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."fiche_performance" (
    "id" TEXT NOT NULL,
    "unite" "public"."UNITE_TYPE" NOT NULL,
    "cible" DOUBLE PRECISION NOT NULL,
    "realisation" DOUBLE PRECISION NOT NULL,
    "ecart" DOUBLE PRECISION NOT NULL,
    "programmeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fiche_performance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."programme" (
    "id" TEXT NOT NULL,
    "typeProgramme" "public"."TYPE_PROGRAMME" NOT NULL,
    "objectifGlobal" TEXT,
    "sourceVerification" TEXT,
    "indicateur" TEXT,
    "hypothese" TEXT,
    "annee" INTEGER NOT NULL,
    "statut" "public"."STATUT_PROGRAMME" NOT NULL DEFAULT 'EN_ATTENTE',
    "commentaireAdmin" TEXT,
    "communeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "programme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."action" (
    "id" TEXT NOT NULL,
    "nomAction" TEXT NOT NULL,
    "objectifSpecifique" TEXT,
    "indicateur" TEXT,
    "sourceVerification" TEXT,
    "hypothese" TEXT,
    "programmeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "action_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."activite" (
    "id" TEXT NOT NULL,
    "nomActivite" TEXT NOT NULL,
    "sourceVerification" TEXT,
    "indicateurResultats" TEXT,
    "resultatsAttendus" TEXT,
    "annee" INTEGER NOT NULL,
    "actionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "activite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."compte" (
    "id" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "nomCategorie" TEXT NOT NULL,
    "typeCompte" "public"."TYPE_COMPTE" NOT NULL,
    "communeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "compte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."depense" (
    "id" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "libelle" TEXT NOT NULL,
    "compteAdministratif" DOUBLE PRECISION NOT NULL,
    "budgetPrevisionnel" DOUBLE PRECISION NOT NULL,
    "typeSection" "public"."TYPE_SECTION" NOT NULL,
    "annee" INTEGER NOT NULL,
    "communeId" TEXT NOT NULL,
    "compteId" TEXT NOT NULL,
    "activiteId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "depense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."recette" (
    "id" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "libelle" TEXT NOT NULL,
    "compteAdministratif" DOUBLE PRECISION NOT NULL,
    "budget" DOUBLE PRECISION NOT NULL,
    "typeSection" "public"."TYPE_SECTION" NOT NULL,
    "annee" INTEGER NOT NULL,
    "communeId" TEXT NOT NULL,
    "compteId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recette_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "public"."utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "commune_nomCommune_districtId_key" ON "public"."commune"("nomCommune", "districtId");

-- CreateIndex
CREATE UNIQUE INDEX "programme_typeProgramme_annee_communeId_key" ON "public"."programme"("typeProgramme", "annee", "communeId");

-- CreateIndex
CREATE UNIQUE INDEX "compte_numero_communeId_key" ON "public"."compte"("numero", "communeId");

-- CreateIndex
CREATE UNIQUE INDEX "depense_numero_annee_communeId_key" ON "public"."depense"("numero", "annee", "communeId");

-- CreateIndex
CREATE UNIQUE INDEX "recette_numero_communeId_key" ON "public"."recette"("numero", "communeId");

-- AddForeignKey
ALTER TABLE "public"."utilisateur" ADD CONSTRAINT "utilisateur_communeId_fkey" FOREIGN KEY ("communeId") REFERENCES "public"."commune"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."activity_log" ADD CONSTRAINT "activity_log_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."commune" ADD CONSTRAINT "commune_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "public"."district"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."fiche_performance" ADD CONSTRAINT "fiche_performance_programmeId_fkey" FOREIGN KEY ("programmeId") REFERENCES "public"."programme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."programme" ADD CONSTRAINT "programme_communeId_fkey" FOREIGN KEY ("communeId") REFERENCES "public"."commune"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."action" ADD CONSTRAINT "action_programmeId_fkey" FOREIGN KEY ("programmeId") REFERENCES "public"."programme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."activite" ADD CONSTRAINT "activite_actionId_fkey" FOREIGN KEY ("actionId") REFERENCES "public"."action"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."compte" ADD CONSTRAINT "compte_communeId_fkey" FOREIGN KEY ("communeId") REFERENCES "public"."commune"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."depense" ADD CONSTRAINT "depense_communeId_fkey" FOREIGN KEY ("communeId") REFERENCES "public"."commune"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."depense" ADD CONSTRAINT "depense_compteId_fkey" FOREIGN KEY ("compteId") REFERENCES "public"."compte"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."depense" ADD CONSTRAINT "depense_activiteId_fkey" FOREIGN KEY ("activiteId") REFERENCES "public"."activite"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."recette" ADD CONSTRAINT "recette_communeId_fkey" FOREIGN KEY ("communeId") REFERENCES "public"."commune"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."recette" ADD CONSTRAINT "recette_compteId_fkey" FOREIGN KEY ("compteId") REFERENCES "public"."compte"("id") ON DELETE CASCADE ON UPDATE CASCADE;
