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
    const tableName = this.getTableName(period);
    
    const query = `
      SELECT *
      FROM \`${this.projectId}.${this.datasetId}.${tableName}\`
      ORDER BY date DESC
      LIMIT 30
    `;

    try {
      const [rows] = await this.bigquery.query({
        query,
        location: 'US', // Adjust location as needed
      });

      return rows;
    } catch (error) {
      console.error(`Error querying ${period} metrics:`, error);
      throw new Error(`Failed to fetch ${period} metrics from BigQuery`);
    }
  }

  async getCurrentMetrics(period: 'daily' | 'weekly' | 'monthly'): Promise<any> {
    const tableName = this.getTableName(period);
    
    const query = `
      SELECT *
      FROM \`${this.projectId}.${this.datasetId}.${tableName}\`
      ORDER BY date DESC
      LIMIT 1
    `;

    try {
      const [rows] = await this.bigquery.query({
        query,
        location: 'US',
      });

      return rows[0] || null;
    } catch (error) {
      console.error(`Error querying current ${period} metrics:`, error);
      throw new Error(`Failed to fetch current ${period} metrics from BigQuery`);
    }
  }

  async getPreviousMetrics(period: 'daily' | 'weekly' | 'monthly'): Promise<any> {
    const tableName = this.getTableName(period);
    
    const query = `
      SELECT *
      FROM \`${this.projectId}.${this.datasetId}.${tableName}\`
      ORDER BY date DESC
      LIMIT 1 OFFSET 1
    `;

    try {
      const [rows] = await this.bigquery.query({
        query,
        location: 'US',
      });

      return rows[0] || null;
    } catch (error) {
      console.error(`Error querying previous ${period} metrics:`, error);
      throw new Error(`Failed to fetch previous ${period} metrics from BigQuery`);
    }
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