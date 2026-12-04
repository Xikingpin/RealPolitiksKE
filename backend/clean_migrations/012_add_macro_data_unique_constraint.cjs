exports.up = async (pgm) => {
    pgm.sql(`
      -- ============================================================
      -- Add unique constraint to macro_data for ON CONFLICT support
      -- This is required for migration 011 to work properly
      -- ============================================================
      
      -- First, remove any duplicate rows (safety measure)
      DELETE FROM macro_data 
      WHERE id NOT IN (
        SELECT MIN(id) 
        FROM macro_data 
        GROUP BY fiscal_year_id, indicator_code, observation_date
      );
      
      -- Add the unique constraint
      ALTER TABLE macro_data 
      ADD CONSTRAINT uq_macro_data_fiscal_indicator_date 
      UNIQUE (fiscal_year_id, indicator_code, observation_date);
    `);
  };
  
  exports.down = async (pgm) => {
    pgm.sql(`
      ALTER TABLE macro_data 
      DROP CONSTRAINT IF EXISTS uq_macro_data_fiscal_indicator_date;
    `);
  };