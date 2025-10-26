import * as SQLite from 'expo-sqlite';

// Abre ou cria o banco de dados 'tasks.db'
const db = SQLite.openDatabaseSync('tasks.db');

// Define os tipos de valores que podem ser passados para uma query SQL.
type SQLValue = string | number | null | boolean;

// Define o tipo para uma tarefa, como esperado pelo banco de dados
export type Task = {
  id: number;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  scheduledDate?: string;
  scheduledTime?: string;
  createdAt: string;
};

// Tipo para inserir uma nova tarefa (sem o 'id')
type InsertTask = Omit<Task, 'id'>;

// Tipo para atualizar uma tarefa (id é obrigatório, outros campos são opcionais)
type UpdateTask = Partial<Omit<Task, 'id'>> & {
  id: number;
};

/**
 * Inicializa o banco de dados, criando a tabela 'tasks' se ela não existir.
 */
export const initDatabase = async (): Promise<void> => {
  const query = `
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      priority TEXT NOT NULL,
      scheduledDate TEXT,
      scheduledTime TEXT,
      createdAt TEXT NOT NULL
    );
  `;
  await db.execAsync(query);
};

/**
 * Busca todas as tarefas do banco de dados.
 */
export const fetchTasks = async (): Promise<Task[]> => {
  const allRows = await db.getAllAsync<Task>('SELECT * FROM tasks ORDER BY createdAt DESC;');
  // A nova API já converte 0/1 para boolean automaticamente.
  const tasks = allRows.map(row => ({ ...row, completed: !!row.completed }));
  return tasks;
};

/**
 * Insere uma nova tarefa no banco de dados.
 */
export const insertTask = (task: InsertTask): Promise<SQLite.SQLiteRunResult> => {
  const { title, completed, priority, scheduledDate, scheduledTime, createdAt } = task;
  const query = `
    INSERT INTO tasks (title, completed, priority, scheduledDate, scheduledTime, createdAt) 
    VALUES (?, ?, ?, ?, ?, ?);
  `;
  // Garante que valores 'undefined' sejam convertidos para 'null' para segurança no DB.
  const args: SQLValue[] = [
    title, completed, priority, scheduledDate ?? null, 
    scheduledTime ?? null, createdAt
  ];
  
  return db.runAsync(query, args);
};

/**
 * Atualiza uma tarefa existente no banco de dados.
 */
export const updateTask = (task: UpdateTask): Promise<SQLite.SQLiteRunResult> => {
  const { id, ...fieldsToUpdate } = task;

  // Filtra campos com valor 'undefined' para não incluí-los na query de atualização.
  const validFields = Object.entries(fieldsToUpdate).filter(
      ([, value]) => value !== undefined
  );

  if (validFields.length === 0) {
    // Se não há campos para atualizar, resolve a promessa para evitar uma query SQL inválida.
    console.warn(`Tentativa de atualizar a tarefa ${id} sem nenhum campo válido.`);
    return Promise.resolve({} as SQLite.SQLiteRunResult);
  }

  // Constrói a query dinamicamente
  const setClause = validFields.map(([key]) => `${key} = ?`).join(', ');
  
  // A nova API lida com booleanos diretamente.
  const values: SQLValue[] = validFields.map(([, value]) => value as SQLValue);

  const query = `UPDATE tasks SET ${setClause} WHERE id = ?;`;
  const args: SQLValue[] = [...values, id];

  return db.runAsync(query, args);
};

/**
 * Remove uma tarefa do banco de dados pelo seu ID.
 */
export const removeTask = (id: number): Promise<SQLite.SQLiteRunResult> => {
  const query = 'DELETE FROM tasks WHERE id = ?;';
  return db.runAsync(query, [id]);
};
