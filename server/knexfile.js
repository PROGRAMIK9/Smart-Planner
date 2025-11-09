// Update with your config settings.

/**
 * @type { Object.<string, import("knex").Knex.Config> }
 */
module.exports = {

  development: {
    client: 'pg', // Tells Knex you are using PostgreSQL
    connection: {
      host: '127.0.0.1',     // Your local machine
      port: 5432,            // Default PostgreSQL port
      database: 'planner_db',
      user:     'postgres',
      password: 'openaudit@123' // The name of the database you created
    },
    migrations: {
      directory: './db/migrations' // We'll use this in the next step
    }
  },

  staging: {
    client: 'postgresql',
    connection: {
      database: 'planner_db',
      user:     'postgres',
      password: 'openaudit@123'
    },
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  },

  production: {
    client: 'postgresql',
    connection: {
      database: 'planner_db',
      user:     'postgres',
      password: 'openaudit@123'
    },
    pool: {
      min: 2,
      max: 10
    },
    migrations: {
      tableName: 'knex_migrations'
    }
  }

};
