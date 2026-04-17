import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from supabase import create_client, Client

# 1. Load your credentials
load_dotenv()

app = Flask(__name__)
CORS(app) # This allows React to talk to Flask

# 2. Initialize Supabase
url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")
supabase: Client = create_client(url, key)

# 3. TEST ROUTE: To check if Flask is alive
@app.route('/')
def home():
    return {"message": "Flask Backend is Running!"}

# 4. GET ROUTE: Fetch all expenses from Supabase
@app.route('/get-expenses', methods=['GET'])
def get_expenses():
    try:
        response = supabase.table('expenses').select("*").execute()
        return jsonify(response.data), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400

# 5. POST ROUTE: Add a new expense
@app.route('/add-expense', methods=['POST'])
def add_expense():
    try:
        # 1. Get the actual data sent from the React form
        data = request.json
        print(f"DEBUG: Data received from React: {data}")

        # 2. Use the variables from 'data' instead of hardcoded text
        new_row = {
            "amount": float(data.get('amount')),
            "category": data.get('category'),
            "description": data.get('description')
        }

        # 3. Insert the REAL data into Supabase
        result = supabase.table('expenses').insert(new_row).execute()
        
        return jsonify({"status": "success", "data": result.data}), 201

    except Exception as e:
        print(f"DEBUG: ERROR SAVING: {str(e)}")
        return jsonify({"error": str(e)}), 400
@app.route('/delete-expense/<id>', methods=['DELETE'])
def delete_expense(id):
    try:
        # Tell Supabase to find the row with this ID and delete it
        supabase.table('expenses').delete().eq('id', id).execute()
        return jsonify({"status": "deleted"}), 200
    except Exception as e:
        print(f"DELETE ERROR: {str(e)}")
        return jsonify({"error": str(e)}), 400    
@app.route('/get-budget', methods=['GET'])
def get_budget():
    try:
        result = supabase.table('settings').select('value').eq('key', 'monthly_budget').single().execute()
        return jsonify({"budget": result.data['value']}), 200
    except Exception as e:
        return jsonify({"budget": 10000}), 200 # Default if something fails

@app.route('/update-budget', methods=['POST'])
def update_budget():
    try:
        new_value = request.json.get('budget')
        supabase.table('settings').update({"value": new_value}).eq('key', 'monthly_budget').execute()
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400        

if __name__ == '__main__':
    # '0.0.0.0' tells Flask to listen on every available network interface
    app.run(debug=True, port=5000, host='0.0.0.0')