from flask import jsonify

from utilities.db_connect import DB_Connect


class DB_Common():

    def __init__(self):
        self.connection = DB_Connect()

    def create_task(self, task_date, task_name):
        cursor = self.connection.cursor
        cursor.execute("""
            INSERT INTO daily_task (date, task)
            VALUES (%s, %s)
            RETURNING task_id
        """, (task_date, task_name))
        task_id = cursor.fetchone()[0]
        self.connection.commit()
        cursor.close()
        return task_id

    def execute_trade(self, trade_details):
        cursor = self.connection.cursor

        cursor.execute("""
            INSERT INTO trade_blotter
            (trade_status, timestamp, ccy_pair, direction, base_ccy, base_amount,
             counter_ccy, counter_ccy_amount, rate, dealt_rate,
             markup, profit, source, order_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING trade_id, trade_status, timestamp, ccy_pair, direction,
                      base_ccy, base_amount, counter_ccy, counter_ccy_amount,
                      rate, dealt_rate, markup, profit, source, order_id;
        """, trade_details)

        new_trade = cursor.fetchone()
        print(new_trade)
        self.connection.commit()
        cursor.close()

        return new_trade

    def retrieve_tasks(self, start_date, end_date):
        cursor = self.connection.cursor

        cursor.execute("""
            SELECT task_id, date, task
            FROM daily_task
            WHERE date >= %s
              AND date < %s
            ORDER BY date, task_id
        """, (start_date, end_date))

        tasks = cursor.fetchall()
        cursor.close()

        return tasks

    def update_task(self, task_id, task_name):
        cursor = self.connection.cursor

        if task_name.strip() == '':
            # Delete task if empty
            cursor.execute("""
                DELETE FROM daily_task
                WHERE task_id = %s;
            """, (task_id,))
            self.connection.commit()
            cursor.close()
            return task_id

        else:
            cursor.execute("""
                UPDATE daily_task
                SET task = %s
                WHERE task_id = %s
                RETURNING task_id, date, task;
            """, (task_name, task_id))

            result = cursor.fetchone()
            self.connection.commit()
            cursor.close()
            return result[0]  # task_id



