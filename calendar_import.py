"""
Module pour importer et exporter des trajets depuis/vers des fichiers calendrier
Supporte: ICS, CSV, JSON
"""

from flask import Blueprint, request, jsonify, send_file
from datetime import datetime, timedelta
from io import StringIO, BytesIO
import csv
import json
import uuid
import re

calendar_import_bp = Blueprint('calendar_import', __name__)


def parse_ics_file(file_content):
    """Parse un fichier ICS et extrait les événements"""
    trips = []
    
    # Parser simple des fichiers ICS
    lines = file_content.split('\n')
    current_event = {}
    
    for line in lines:
        line = line.strip()
        
        if line.startswith('BEGIN:VEVENT'):
            current_event = {}
        elif line.startswith('SUMMARY:'):
            current_event['summary'] = line.replace('SUMMARY:', '')
        elif line.startswith('DTSTART:'):
            date_str = line.replace('DTSTART:', '').replace('Z', '')
            current_event['start'] = date_str
        elif line.startswith('DTEND:'):
            date_str = line.replace('DTEND:', '').replace('Z', '')
            current_event['end'] = date_str
        elif line.startswith('LOCATION:'):
            current_event['location'] = line.replace('LOCATION:', '')
        elif line.startswith('DESCRIPTION:'):
            current_event['description'] = line.replace('DESCRIPTION:', '')
        elif line.startswith('END:VEVENT'):
            if current_event:
                trip = parse_ics_event(current_event)
                if trip:
                    trips.append(trip)
    
    return trips


def parse_ics_event(event):
    """Convertit un événement ICS en trajet"""
    try:
        summary = event.get('summary', '')
        # Parser le titre pour extraire les villes
        # Format attendu: "Trajet: Paris -> Lyon" ou similaire
        
        match = re.search(r'(\w+)\s*(?:->|→|vers|to)\s*(\w+)', summary, re.IGNORECASE)
        
        if not match:
            return None
        
        departure_city = match.group(1).strip()
        arrival_city = match.group(2).strip()
        
        # Parser la date
        start_str = event.get('start', '')
        departure_time = parse_ics_date(start_str)
        
        trip = {
            'id': str(uuid.uuid4())[:8],
            'departure_city': departure_city,
            'arrival_city': arrival_city,
            'departure_address': event.get('location', ''),
            'arrival_address': event.get('location', ''),
            'departure_time': departure_time,
            'available_seats': 1,
            'price_per_seat': 0,
            'description': event.get('description', ''),
            'driver': None,
            'reservations': []
        }
        
        return trip
    except Exception as e:
        print(f"Erreur lors du parsing ICS: {e}")
        return None


def parse_ics_date(date_str):
    """Parse une date au format ICS"""
    try:
        # Format: 20231215T100000 ou 20231215T100000Z
        if 'T' in date_str:
            dt = datetime.strptime(date_str.replace('Z', ''), '%Y%m%dT%H%M%S')
        else:
            dt = datetime.strptime(date_str, '%Y%m%d')
        
        return dt.isoformat()
    except:
        return datetime.now().isoformat()


def parse_csv_file(file_content):
    """Parse un fichier CSV et extrait les trajets"""
    trips = []
    
    try:
        f = StringIO(file_content)
        reader = csv.DictReader(f)
        
        for row in reader:
            try:
                trip = {
                    'id': str(uuid.uuid4())[:8],
                    'departure_city': row.get('departure_city', '').strip(),
                    'arrival_city': row.get('arrival_city', '').strip(),
                    'departure_address': row.get('departure_address', '').strip(),
                    'arrival_address': row.get('arrival_address', '').strip(),
                    'departure_time': row.get('departure_time', '').strip(),
                    'available_seats': int(row.get('available_seats', 1)),
                    'price_per_seat': float(row.get('price_per_seat', 0)),
                    'description': row.get('description', '').strip(),
                    'driver': None,
                    'reservations': []
                }
                
                if trip['departure_city'] and trip['arrival_city']:
                    trips.append(trip)
            except (ValueError, KeyError) as e:
                print(f"Erreur lors du parsing d'une ligne CSV: {e}")
                continue
    except Exception as e:
        print(f"Erreur lors du parsing CSV: {e}")
    
    return trips


def parse_json_file(file_content):
    """Parse un fichier JSON et extrait les trajets"""
    try:
        data = json.loads(file_content)
        
        if isinstance(data, list):
            trips = data
        elif isinstance(data, dict) and 'trips' in data:
            trips = data['trips']
        else:
            return []
        
        # Valider et normaliser les trajets
        valid_trips = []
        for trip in trips:
            if all(k in trip for k in ['departure_city', 'arrival_city', 'departure_time']):
                trip['id'] = trip.get('id', str(uuid.uuid4())[:8])
                trip['available_seats'] = trip.get('available_seats', 1)
                trip['price_per_seat'] = trip.get('price_per_seat', 0)
                trip['description'] = trip.get('description', '')
                trip['driver'] = trip.get('driver', None)
                trip['reservations'] = trip.get('reservations', [])
                valid_trips.append(trip)
        
        return valid_trips
    except Exception as e:
        print(f"Erreur lors du parsing JSON: {e}")
        return []


def generate_ics_calendar(trip):
    """Génère un contenu ICS pour un trajet"""
    
    # Convertir la chaîne ISO en datetime si nécessaire
    if isinstance(trip['departure_time'], str):
        try:
            departure_dt = datetime.fromisoformat(trip['departure_time'].replace('Z', '+00:00'))
        except:
            departure_dt = datetime.now()
    else:
        departure_dt = trip['departure_time']
    
    # Estimer 2h de trajet par défaut
    arrival_dt = departure_dt + timedelta(hours=2)
    
    # Format pour ICS
    departure_str = departure_dt.strftime('%Y%m%dT%H%M%S')
    arrival_str = arrival_dt.strftime('%Y%m%dT%H%M%S')
    now_str = datetime.now().strftime('%Y%m%dT%H%M%SZ')
    
    # Générer l'UID unique
    event_uid = f"trip-{trip.get('id', uuid.uuid4())}-{uuid.uuid4().hex[:8]}@covoituramis.com"
    
    # Description
    description = f"Trajet de covoiturage\\n"
    description += f"Départ: {trip.get('departure_address', trip['departure_city'])}\\n"
    description += f"Arrivée: {trip.get('arrival_address', trip['arrival_city'])}\\n"
    description += f"Prix: {trip.get('price_per_seat', 0)}€ par place\\n"
    if trip.get('description'):
        description += f"Notes: {trip['description']}"
    
    ics_content = f"""BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CovoiturAmis//CovoiturAmis App//FR
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:{event_uid}
DTSTART:{departure_str}Z
DTEND:{arrival_str}Z
DTSTAMP:{now_str}
CREATED:{now_str}
DESCRIPTION:{description}
LOCATION:{trip.get('departure_address', trip['departure_city'])}
SUMMARY:Covoiturage: {trip['departure_city']} → {trip['arrival_city']}
STATUS:CONFIRMED
SEQUENCE:0
END:VEVENT
END:VCALENDAR
"""
    
    return ics_content


def generate_csv_export(trips):
    """Génère une chaîne CSV pour les trajets"""
    output = StringIO()
    
    fieldnames = [
        'id',
        'departure_city',
        'arrival_city',
        'departure_address',
        'arrival_address',
        'departure_time',
        'available_seats',
        'price_per_seat',
        'description'
    ]
    
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    
    for trip in trips:
        writer.writerow({
            'id': trip.get('id', ''),
            'departure_city': trip.get('departure_city', ''),
            'arrival_city': trip.get('arrival_city', ''),
            'departure_address': trip.get('departure_address', ''),
            'arrival_address': trip.get('arrival_address', ''),
            'departure_time': trip.get('departure_time', ''),
            'available_seats': trip.get('available_seats', 1),
            'price_per_seat': trip.get('price_per_seat', 0),
            'description': trip.get('description', '')
        })
    
    return output.getvalue()


def generate_json_export(trips):
    """Génère une chaîne JSON pour les trajets"""
    return json.dumps(trips, indent=2, ensure_ascii=False, default=str)


# Routes API

@calendar_import_bp.route('/calendar/import', methods=['POST'])
def import_calendar():
    """Importe des trajets depuis un fichier"""
    
    if 'file' not in request.files:
        return jsonify({'error': 'Aucun fichier fourni'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'Aucun fichier sélectionné'}), 400
    
    # Déterminer le type de fichier
    filename = file.filename.lower()
    
    try:
        file_content = file.read().decode('utf-8')
    except:
        return jsonify({'error': 'Erreur de lecture du fichier'}), 400
    
    trips = []
    
    if filename.endswith('.ics'):
        trips = parse_ics_file(file_content)
    elif filename.endswith('.csv'):
        trips = parse_csv_file(file_content)
    elif filename.endswith('.json'):
        trips = parse_json_file(file_content)
    else:
        return jsonify({'error': 'Format de fichier non supporté'}), 400
    
    if not trips:
        return jsonify({'error': 'Aucun trajet trouvé dans le fichier'}), 400
    
    return jsonify({
        'imported_trips': trips,
        'count': len(trips),
        'message': f'{len(trips)} trajet(s) importé(s) avec succès'
    }), 200


@calendar_import_bp.route('/calendar/export/<int:trip_id>', methods=['GET'])
def export_trip_ics(trip_id):
    """Exporte un trajet au format ICS"""
    
    # Récupérer le trajet (à adapter selon votre base de données)
    # Pour cet exemple, on crée un trajet fictif
    trip = {
        'id': trip_id,
        'departure_city': 'Paris',
        'arrival_city': 'Lyon',
        'departure_address': 'Gare de Lyon',
        'arrival_address': 'Perrache',
        'departure_time': datetime.now().isoformat(),
        'price_per_seat': 25
    }
    
    ics_content = generate_ics_calendar(trip)
    
    # Retourner le fichier
    return send_file(
        BytesIO(ics_content.encode('utf-8')),
        mimetype='text/calendar',
        as_attachment=True,
        download_name=f'trajet-{trip_id}.ics'
    )


@calendar_import_bp.route('/calendar/export-all', methods=['GET'])
def export_all_csv():
    """Exporte tous les trajets en CSV"""
    
    # Récupérer tous les trajets (à adapter selon votre base de données)
    trips = [
        {
            'id': '1',
            'departure_city': 'Paris',
            'arrival_city': 'Lyon',
            'departure_address': 'Gare de Lyon',
            'arrival_address': 'Perrache',
            'departure_time': datetime.now().isoformat(),
            'available_seats': 3,
            'price_per_seat': 25,
            'description': 'Test'
        }
    ]
    
    csv_content = generate_csv_export(trips)
    
    return send_file(
        BytesIO(csv_content.encode('utf-8')),
        mimetype='text/csv',
        as_attachment=True,
        download_name='trajets-export.csv'
    )


@calendar_import_bp.route('/calendar/format-examples', methods=['GET'])
def get_format_examples():
    """Retourne des exemples de formats acceptés"""
    
    examples = {
        'csv': """departure_city,arrival_city,departure_address,arrival_address,departure_time,available_seats,price_per_seat,description
Paris,Lyon,Gare de Lyon,Perrache,2025-12-20T10:00:00,3,25,Trajet direct non-fumeur
Marseille,Nice,Centre Bourse,Gare Nice-Ville,2025-12-21T14:00:00,2,20,Côte d'Azur""",
        
        'json': {
            'trips': [
                {
                    'departure_city': 'Paris',
                    'arrival_city': 'Lyon',
                    'departure_address': 'Gare de Lyon',
                    'arrival_address': 'Perrache',
                    'departure_time': '2025-12-20T10:00:00',
                    'available_seats': 3,
                    'price_per_seat': 25,
                    'description': 'Trajet direct non-fumeur'
                }
            ]
        },
        
        'ics': """BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CovoiturAmis//CovoiturAmis App//FR
BEGIN:VEVENT
UID:trip-1@covoituramis.com
DTSTART:20251220T100000Z
DTEND:20251220T120000Z
SUMMARY:Covoiturage: Paris → Lyon
LOCATION:Gare de Lyon
DESCRIPTION:Trajet de covoiturage - Paris vers Lyon
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR"""
    }
    
    return jsonify(examples), 200
