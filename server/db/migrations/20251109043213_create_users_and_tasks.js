/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('users',(table)=>{
    table.increments('id').primary();
    table.string('email').notNullable().unique();;
    table.string('password');
    table.string('username');
  }).then(()=>{
    return knex.schema.createTable('tasks',(table)=>{
        table.increments('id').primary();
        table.integer('user_id').references('id').inTable('users').onDelete('CASCADE');
        table.string('title').notNullable();
        table.text('description');
        table.date('date');
        table.timestamp('start_time');
        table.timestamp('end_time');
        table.boolean('completed').notNullable().defaultTo(false);
    });
  })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('tasks')
  .then(()=>{
    return knex.schema.dropTableIfExists('users');
  });
};
