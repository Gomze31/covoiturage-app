import os
from flask import Flask, send_from_directory, jsonify, request
from flask_cors import CORS

# Import calendar_import blueprint if it exists
try:
    from calendar_import import calendar_import_bp
    has_calendar_import = True
except ImportError:
    has_calendar_import = False

# Import calendar routes blueprint if it exists (renamed to avoid stdlib shadowing)
try:
    from calendar_routes import calendar_bp
    has_calendar = True
except ImportError:
    has_calendar = False

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), 'static'))
app.config['SECRET_KEY'] = 'asdf#FGSgvasgf$5$WGT'

# Enable CORS for all routes
CORS(app)

# Register calendar_import blueprint if available
if has_calendar_import:
    app.register_blueprint(calendar_import_bp, url_prefix='/api')

# Register calendar routes blueprint if available
if has_calendar:
    app.register_blueprint(calendar_bp, url_prefix='/api')

# Mock API endpoints for testing
@app.route('/api/trips', methods=['GET'])
def get_trips():
    return jsonify([
        {
            "id": 1,
            "departure": "Paris",
            "destination": "Lyon",
            "date": "2025-01-15",
            "time": "14:00",
            "price": 25,
            "seats": 3,
            "driver": {
                "name": "Jean Dupont",
                "rating": 4.8,
                "trips": 45,
                "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Jean"
            },
            "description": "Trajet direct sur autoroute"
        },
        {
            "id": 2,
            "departure": "Marseille",
            "destination": "Nice",
            "date": "2025-01-16",
            "time": "09:00",
            "price": 20,
            "seats": 2,
            "driver": {
                "name": "Marie Martin",
                "rating": 4.9,
                "trips": 78,
                "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Marie"
            },
            "description": "Vue sur mer, arrêt possible à Cannes"
        }
    ])


@app.route('/api/trips', methods=['POST'])
def create_trip():
    data = request.get_json() or {}
    # Basic validation
    required = ['departure', 'destination', 'date', 'time', 'price', 'seats']
    if not all(k in data and data[k] for k in required):
        return jsonify({'error': 'Champs manquants pour créer un trajet'}), 400

    # Create an id and return the created trip (in-memory)
    try:
        new_id = int(datetime.utcnow().timestamp())
    except Exception:
        new_id = 0

    created = {
        'id': new_id,
        'departure': data.get('departure'),
        'destination': data.get('destination'),
        'date': data.get('date'),
        'time': data.get('time'),
        'price': data.get('price'),
        'seats': data.get('seats'),
        'driver': data.get('driver', {'name': 'Anonyme'}),
        'description': data.get('description', '')
    }

    return jsonify(created), 201


@app.route('/api/reservations', methods=['POST'])
def create_reservation():
    data = request.get_json() or {}
    # Expecting trip_id, user_id, seats
    if not data.get('trip_id') or not data.get('user_id') or not data.get('seats'):
        return jsonify({'error': 'Champs manquants pour la réservation'}), 400

    # In a real app, persist reservation. Here we return success.
    reservation = {
        'id': hash(f"{data.get('trip_id')}-{data.get('user_id')}-{datetime.utcnow().timestamp()}"),
        'trip_id': data.get('trip_id'),
        'user_id': data.get('user_id'),
        'seats': data.get('seats'),
        'message': data.get('message', '')
    }

    return jsonify({'success': True, 'reservation': reservation}), 201
# Authentication endpoints
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    # En production, hachez le mot de passe et enregistrez dans la base de données
    user = {
        'id': hash(data.get('email')),
        'username': data.get('username'),
        'email': data.get('email'),
        'phone': data.get('phone', ''),
        'role': data.get('role', 'voyageur'),
        'created_at': '2025-01-01'
    }
    return jsonify({'success': True, 'user': user})

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    # En production, vérifiez les identifiants dans la base de données
    user = {
        'id': hash(data.get('email')),
        'username': data.get('email').split('@')[0],
        'email': data.get('email'),
        'phone': '0123456789',
        'role': data.get('role', 'voyageur'),
        'avatar': f"https://ui-avatars.com/api/?name={data.get('email').split('@')[0]}&background=3b82f6&color=fff",
        'memberSince': 2025,
        'rating': 4.8,
        'reviewCount': 24
    }
    return jsonify({'success': True, 'user': user})

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    return jsonify({'success': True, 'message': 'Déconnecté avec succès'})


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    static_folder_path = app.static_folder
    if path != "" and os.path.exists(os.path.join(static_folder_path, path)):
        return send_from_directory(static_folder_path, path)
    else:
        index_path = os.path.join(static_folder_path, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_folder_path, 'index.html')
        else:
            return "index.html not found", 404


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
