import sqlite3

try:
    conn = sqlite3.connect('sql_app.db')
    cursor = conn.cursor()
    cursor.execute("UPDATE transaction_history SET transaction_type='UPI' WHERE transaction_type='CREDIT_CARD'")
    conn.commit()
    conn.close()
    print("Database updated successfully!")
except Exception as e:
    print(f"Error: {e}")
