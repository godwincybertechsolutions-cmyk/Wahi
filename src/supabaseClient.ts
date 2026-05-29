import { createClient } from '@supabase/supabase-js';

// Retrieve credentials from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Verify if Supabase variables are set
const isRealSupabase = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'YOUR_SUPABASE_URL');

// Log database connection status
if (isRealSupabase) {
  console.log('%cWahi DB: Connected to Supabase Cloud Database', 'color: #00E676; font-weight: bold;');
} else {
  console.log('%cWahi DB: Running in Local Simulation Mode (LocalStorage fallback)', 'color: #FFB300; font-weight: bold;');
}

// -------------------------------------------------------------
// High-Fidelity Mock Supabase Client for offline/fallback testing
// -------------------------------------------------------------
class MockQueryBuilder {
  private table: string;
  private filters: Array<(item: any) => boolean> = [];
  private orderCol: string | null = null;
  private orderAsc: boolean = true;
  private limitCount: number | null = null;

  constructor(table: string) {
    this.table = table;
  }

  private getData(): any[] {
    const data = localStorage.getItem(`wahi_mock_db_${this.table}`);
    return data ? JSON.parse(data) : [];
  }

  private saveData(data: any[]) {
    localStorage.setItem(`wahi_mock_db_${this.table}`, JSON.stringify(data));
  }

  select(columns: string = '*') {
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push((item) => {
      // Handle nested values if any, otherwise direct compare
      return item[column] === value;
    });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderCol = column;
    this.orderAsc = options?.ascending ?? true;
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  async insert(data: any | any[]) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const items = this.getData();
    const rowsToInsert = Array.isArray(data) ? data : [data];
    const insertedRows = rowsToInsert.map((row) => ({
      id: row.id || Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
      created_at: new Date().toISOString(),
      ...row,
    }));

    items.push(...insertedRows);
    this.saveData(items);

    return { data: insertedRows, error: null };
  }

  async update(data: any) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const items = this.getData();
    const updatedRows: any[] = [];

    const newItems = items.map((item: any) => {
      let matches = true;
      for (const filter of this.filters) {
        if (!filter(item)) {
          matches = false;
          break;
        }
      }
      if (matches) {
        const updated = { ...item, ...data };
        updatedRows.push(updated);
        return updated;
      }
      return item;
    });

    this.saveData(newItems);
    return { data: updatedRows, error: null };
  }

  async delete() {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const items = this.getData();
    const remainingRows: any[] = [];
    const deletedRows: any[] = [];

    items.forEach((item: any) => {
      let matches = true;
      for (const filter of this.filters) {
        if (!filter(item)) {
          matches = false;
          break;
        }
      }
      if (matches) {
        deletedRows.push(item);
      } else {
        remainingRows.push(item);
      }
    });

    this.saveData(remainingRows);
    return { data: deletedRows, error: null };
  }

  private async execute() {
    await new Promise((resolve) => setTimeout(resolve, 200));
    let items = this.getData();

    // Apply filters
    for (const filter of this.filters) {
      items = items.filter(filter);
    }

    // Apply sorting
    if (this.orderCol) {
      items.sort((a, b) => {
        const valA = a[this.orderCol!];
        const valB = b[this.orderCol!];
        if (valA < valB) return this.orderAsc ? -1 : 1;
        if (valA > valB) return this.orderAsc ? 1 : -1;
        return 0;
      });
    }

    // Apply limit
    if (this.limitCount !== null) {
      items = items.slice(0, this.limitCount);
    }

    return { data: items, error: null };
  }

  // Promise resolution support so this query builder can be directly awaited
  then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    return this.execute().then(onfulfilled, onrejected);
  }

  async single() {
    const res = await this.execute();
    if (res.data.length === 0) {
      return { data: null, error: { message: 'Row not found', code: 'PGRST116' } };
    }
    return { data: res.data[0], error: null };
  }

  async maybeSingle() {
    const res = await this.execute();
    return { data: res.data[0] || null, error: null };
  }
}

const mockSupabase = {
  from(table: string) {
    return new MockQueryBuilder(table);
  },
};

// Export active client instance
export const supabase = isRealSupabase
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (mockSupabase as unknown as ReturnType<typeof createClient>);
