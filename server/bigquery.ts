import { BigQuery } from '@google-cloud/bigquery';

interface BigQueryConfig {
  projectId: string;
  keyFilename?: string;
  credentials?: {
    client_email: string;
    private_key: string;
  };
}

class BigQueryService {
  private bigquery: BigQuery;
  private projectId: string;
  private datasetId: string;

  constructor() {
    // Get credentials from environment variables
    const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    
    if (!serviceAccountEmail || !privateKey) {
      throw new Error('Missing BigQuery credentials in environment variables');
    }

    // Use your actual BigQuery project and dataset
    this.projectId = process.env.GOOGLE_CLOUD_PROJECT_ID?.trim() || 'gtm-p3gj3zzk-nthlo';
    
    // Extract just the dataset name if it contains project.dataset format
    const datasetEnv = process.env.BIGQUERY_DATASET_ID?.trim() || 'lifetimely_demo';
    this.datasetId = datasetEnv.includes('.') ? datasetEnv.split('.').pop() || 'lifetimely_demo' : datasetEnv;

    const config: BigQueryConfig = {
      projectId: this.projectId,
      credentials: {
        client_email: serviceAccountEmail,
        private_key: privateKey,
      },
    };

    this.bigquery = new BigQuery(config);
  }

  async testConnection(): Promise<boolean> {
    try {
      const [datasets] = await this.bigquery.getDatasets();
      console.log('BigQuery connection successful. Available datasets:', datasets.length);
      return true;
    } catch (error) {
      console.error('BigQuery connection failed:', error);
      return false;
    }
  }

  async getLatestMetrics(period: 'daily' | 'weekly' | 'monthly'): Promise<any[]> {
    if (period === 'daily') {
      const tableName = this.getTableName(period);
      const query = `
        SELECT *
        FROM \`${this.projectId}.${this.datasetId}.${tableName}\`
        WHERE date >= '2025-01-01'
        ORDER BY date DESC
        LIMIT 30
      `;

      try {
        const [rows] = await this.bigquery.query({
          query,
          location: 'US', // Adjust location as needed
        });

        // Debug logging to see actual data returned
        console.log(`Daily query returned ${rows.length} rows`);
        if (rows.length > 0) {
          console.log('First 3 dates:', rows.slice(-3).map(r => r.date));
          console.log('Last 3 dates:', rows.slice(0, 3).map(r => r.date));
        }

        return rows;
      } catch (error) {
        console.error(`Error querying ${period} metrics:`, error);
        throw new Error(`Failed to fetch ${period} metrics from BigQuery`);
      }
    } else {
      // Aggregate daily data for weekly/monthly views
      return this.getAggregatedMetrics(period);
    }
  }

  // Aggregate daily data into weekly or monthly periods
  private async getAggregatedMetrics(period: 'weekly' | 'monthly'): Promise<any[]> {
    const dateGrouping = period === 'weekly' 
      ? 'DATE_TRUNC(date, WEEK)' 
      : 'DATE_TRUNC(date, MONTH)';
    
    const query = `
      WITH aggregated AS (
        SELECT
          ${dateGrouping} as date,
          account_name,
          SUM(CAST(revenue_current AS FLOAT64)) as revenue_current,
          SUM(CAST(marketing_spend_current AS FLOAT64)) as marketing_spend_current,
          SUM(CAST(cogs_current AS FLOAT64)) as cogs_current,
          SUM(CAST(google_spend AS FLOAT64)) as google_spend,
          SUM(CAST(meta_spend AS FLOAT64)) as meta_spend,
          COUNT(*) as days_in_period,
          -- Calculate derived metrics
          SUM(CAST(revenue_current AS FLOAT64)) - SUM(CAST(cogs_current AS FLOAT64)) - SUM(CAST(marketing_spend_current AS FLOAT64)) as net_profit
        FROM \`${this.projectId}.${this.datasetId}.daily_summary\`
        WHERE date >= '2025-01-01'
        GROUP BY ${dateGrouping}, account_name
        ORDER BY date DESC
        LIMIT 30
      )
      SELECT 
        date,
        account_name,
        revenue_current,
        marketing_spend_current,
        cogs_current,
        google_spend,
        meta_spend,
        net_profit,
        days_in_period
      FROM aggregated
    `;
    
    console.log(`Fetching aggregated ${period} metrics from daily data...`);
    try {
      const [rows] = await this.bigquery.query({
        query,
        location: 'US',
      });
      console.log(`Retrieved ${rows.length} aggregated ${period} records`);
      return rows;
    } catch (error) {
      console.error(`Error aggregating ${period} metrics:`, error);
      throw new Error(`Failed to aggregate ${period} metrics from daily data`);
    }
  }

  async getCurrentMetrics(period: 'daily' | 'weekly' | 'monthly'): Promise<any> {
    const metrics = await this.getLatestMetrics(period);
    return metrics[0] || null;
  }

  async getPreviousMetrics(period: 'daily' | 'weekly' | 'monthly'): Promise<any> {
    const metrics = await this.getLatestMetrics(period);
    return metrics[1] || null;
  }

  private getTableName(period: 'daily' | 'weekly' | 'monthly'): string {
    // Use your actual BigQuery table names
    const tableMap = {
      daily: 'daily_summary',
      weekly: 'weekly_summary',  // You may need to create or provide this table
      monthly: 'monthly_summary' // You may need to create or provide this table
    };
    
    return tableMap[period];
  }

  // Validate date format helper
  private isValidDateString(dateStr: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateStr)) return false;
    const date = new Date(dateStr + 'T12:00:00');
    return !isNaN(date.getTime()) && dateStr === date.toISOString().split('T')[0];
  }

  // Validate custom date range against available data
  async validateDateRange(period: 'daily' | 'weekly' | 'monthly', startDate?: string, endDate?: string): Promise<{valid: boolean, error?: string}> {
    try {
      if (!startDate || !endDate) {
        return { valid: true }; // No custom range to validate
      }

      if (!this.isValidDateString(startDate) || !this.isValidDateString(endDate)) {
        return { valid: false, error: "Invalid date format. Use YYYY-MM-DD" };
      }

      if (new Date(startDate) > new Date(endDate)) {
        return { valid: false, error: "Start date must be before end date" };
      }

      const availableRange = await this.getDateRange(period);
      const minDate = new Date(availableRange.minDate);
      const maxDate = new Date(availableRange.maxDate);
      const requestStart = new Date(startDate);
      const requestEnd = new Date(endDate);

      if (requestStart < minDate || requestEnd > maxDate) {
        return { valid: false, error: `Date range must be between ${availableRange.minDate} and ${availableRange.maxDate}` };
      }

      return { valid: true };
    } catch (error) {
      return { valid: false, error: "Failed to validate date range" };
    }
  }

  async getDateRange(period: 'daily' | 'weekly' | 'monthly'): Promise<{minDate: string, maxDate: string}> {
    let query: string;
    
    if (period === 'daily') {
      const tableName = this.getTableName(period);
      query = `
        SELECT
          MIN(date) as min_date,
          MAX(date) as max_date
        FROM \`${this.projectId}.${this.datasetId}.${tableName}\`
        WHERE date IS NOT NULL 
        AND date >= '2025-01-01'
        AND (revenue_current IS NOT NULL AND revenue_current > 0)
      `;
    } else {
      // For weekly/monthly, we aggregate from daily data, so get the range from daily_summary
      query = `
        SELECT
          MIN(date) as min_date,
          MAX(date) as max_date
        FROM \`${this.projectId}.${this.datasetId}.daily_summary\`
        WHERE date IS NOT NULL 
        AND date >= '2025-01-01'
        AND (revenue_current IS NOT NULL AND revenue_current > 0)
      `;
    }

    try {
      const [rows] = await this.bigquery.query({
        query,
        location: 'US',
      });

      if (!rows || rows.length === 0 || !rows[0].min_date || !rows[0].max_date) {
        throw new Error(`No date range data available for ${period} period`);
      }

      const minDate = this.formatBigQueryDate(rows[0].min_date);
      const maxDate = this.formatBigQueryDate(rows[0].max_date);

      return { minDate, maxDate };
    } catch (error) {
      console.error(`Error getting date range for ${period}:`, error);
      throw new Error(`Failed to get date range for ${period} period`);
    }
  }

  private formatBigQueryDate(dateValue: any): string {
    // Handle BigQuery date format which can be {value: "2025-09-22"} or direct string
    const rawDate = dateValue?.value || dateValue;
    
    if (typeof rawDate === 'string') {
      // Ensure it's in YYYY-MM-DD format
      const date = new Date(rawDate + 'T12:00:00');
      return date.toISOString().split('T')[0];
    }
    
    throw new Error(`Invalid date format: ${dateValue}`);
  }

  async getTableSchema(period: 'daily' | 'weekly' | 'monthly'): Promise<any> {
    const tableName = this.getTableName(period);
    
    try {
      const dataset = this.bigquery.dataset(this.datasetId);
      const table = dataset.table(tableName);
      const [metadata] = await table.getMetadata();
      
      return metadata.schema.fields;
    } catch (error) {
      console.error(`Error getting schema for ${tableName}:`, error);
      throw new Error(`Failed to get schema for ${tableName}`);
    }
  }
}

export const bigQueryService = new BigQueryService();