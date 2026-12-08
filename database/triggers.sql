-- ============================================================================
-- Hospital Management System - Triggers
-- Database: hospital_management
-- ============================================================================

USE hospital_management;

DROP TRIGGER IF EXISTS trg_check_medicine_stock_before_insert;
DROP TRIGGER IF EXISTS trg_deduct_medicine_stock_after_insert;

DELIMITER //

-- ============================================================================
-- Trigger 1: BEFORE INSERT on Prescription_Item
-- Purpose: Checks if enough medicine stock is available before inserting.
--          Raises SQLSTATE '45000' to block insertion if stock is too low.
-- ============================================================================
CREATE TRIGGER trg_check_medicine_stock_before_insert
BEFORE INSERT ON Prescription_Item
FOR EACH ROW
BEGIN
    DECLARE available_stock INT;

    SELECT stock_quantity INTO available_stock
    FROM Medicine
    WHERE medicine_id = NEW.medicine_id;

    IF available_stock < NEW.quantity THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Insufficient medicine stock available for this prescription item.';
    END IF;
END //

-- ============================================================================
-- Trigger 2: AFTER INSERT on Prescription_Item
-- Purpose: Automatically deducts the prescribed quantity from
--          Medicine.stock_quantity after a prescription item is inserted.
-- ============================================================================
CREATE TRIGGER trg_deduct_medicine_stock_after_insert
AFTER INSERT ON Prescription_Item
FOR EACH ROW
BEGIN
    UPDATE Medicine
    SET stock_quantity = stock_quantity - NEW.quantity
    WHERE medicine_id = NEW.medicine_id;
END //

DELIMITER ;
