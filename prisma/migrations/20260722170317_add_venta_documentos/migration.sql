-- DropForeignKey
ALTER TABLE `documentos_pago` DROP FOREIGN KEY `documentos_pago_compra_id_fkey`;

-- DropIndex
DROP INDEX `documentos_pago_compra_id_fkey` ON `documentos_pago`;

-- AlterTable
ALTER TABLE `documentos_pago` ADD COLUMN `venta_id` VARCHAR(191) NULL,
    MODIFY `compra_id` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `documentos_pago` ADD CONSTRAINT `documentos_pago_compra_id_fkey` FOREIGN KEY (`compra_id`) REFERENCES `compras`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `documentos_pago` ADD CONSTRAINT `documentos_pago_venta_id_fkey` FOREIGN KEY (`venta_id`) REFERENCES `ventas`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
