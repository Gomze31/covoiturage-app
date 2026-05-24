from flask import Blueprint, request, jsonify, Response
from flask import Blueprint, request, jsonify, Response, render_template_string
from src.models.user import db, User
from src.models.trip import Trip
from datetime import datetime, timedelta
import uuid
import urllib.parse

calendar_bp = Blueprint('calendar', __name__)

BOARDING_PASS_HTML = """
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Carte d'Embarquement - CovoiturAmis</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --accent-500: #06b6d4;
            --primary-500: #3b82f6;
            --bg-900: #071124;
            --card-900: #0b2540;
            --muted-400: #94a3b8;
            --text: #ffffff;
        }
        body {
            font-family: 'Inter', sans-serif;
            background: var(--bg-900);
            background-image: radial-gradient(circle at top right, rgba(59, 130, 246, 0.15), transparent 40%),
                              radial-gradient(circle at bottom left, rgba(6, 182, 212, 0.15), transparent 40%);
            color: var(--text);
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
        }
        .ticket {
            display: flex;
            flex-direction: column;
            background: rgba(11, 37, 64, 0.6);
            backdrop-filter: blur(16px);
            border: 1px solid rgba(6, 182, 212, 0.3);
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 30px rgba(6, 182, 212, 0.1);
            width: 100%;
            max-width: 800px;
            overflow: hidden;
        }
        @media (min-width: 768px) {
            .ticket { flex-direction: row; }
        }
        .ticket-main {
            padding: 40px;
            flex: 1;
            border-bottom: 2px dashed rgba(255,255,255,0.1);
        }
        @media (min-width: 768px) {
            .ticket-main { border-bottom: none; border-right: 2px dashed rgba(255,255,255,0.1); }
        }
        .ticket-stub {
            padding: 40px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: rgba(6, 182, 212, 0.05);
        }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; }
        .brand { font-size: 24px; font-weight: 800; background: linear-gradient(135deg, var(--accent-500), var(--primary-500)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .route { display: flex; align-items: center; gap: 20px; margin-bottom: 40px; }
        .city { flex: 1; }
        .city h2 { font-size: 36px; margin: 0; font-weight: 700; }
        .city p { margin: 5px 0 0 0; color: var(--muted-400); font-size: 14px; }
        .icon-car { font-size: 32px; color: var(--accent-500); }
        .details { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
        .label { font-size: 12px; text-transform: uppercase; color: var(--muted-400); letter-spacing: 1px; margin-bottom: 4px; }
        .value { font-size: 18px; font-weight: 600; }
        .qr-code { background: white; padding: 15px; border-radius: 12px; margin-bottom: 20px; }
        .qr-code img { display: block; width: 150px; height: 150px; }
        .notice { font-size: 12px; color: var(--muted-400); text-align: center; margin-top: 20px;}
    </style>
</head>
<body>
    <div class="ticket">
        <div class="ticket-main">
            <div class="header">
                <div class="brand">CovoiturAmis</div>
                <div class="role" style="font-weight: 600; padding: 6px 16px; background: rgba(6, 182, 212, 0.1); border-radius: 20px; color: var(--accent-500);">{{ role }}</div>
            </div>
            <div class="route">
                <div class="city">
                    <h2>{{ trip.departure_city[:3].upper() }}</h2>
                    <p>{{ trip.departure_city }}</p>
                </div>
                <div class="icon-car">🚗</div>
                <div class="city" style="text-align: right;">
                    <h2>{{ trip.arrival_city[:3].upper() }}</h2>
                    <p>{{ trip.arrival_city }}</p>
                </div>
            </div>
            <div class="details">
                <div><div class="label">Conducteur</div><div class="value">{{ driver_name }}</div></div>
                <div><div class="label">Date de départ</div><div class="value">{{ start_time }}</div></div>
                <div><div class="label">Lieu de RDV</div><div class="value">{{ trip.departure_address or trip.departure_city }}</div></div>
                <div><div class="label">Prix / Place</div><div class="value">{{ trip.price_per_seat }} €</div></div>
            </div>
        </div>
        <div class="ticket-stub">
            <div class="qr-code">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=covoituramis-trip-{{ trip.id }}-{{ user.id }}" alt="QR Code">
            </div>
            <div class="label">SCANNEZ-MOI</div>
            <div class="value" style="font-size: 14px; margin-top: 10px;">ID: #{{ "%05d" % trip.id }}</div>
        </div>
    </div>
</body>
</html>
"""

def generate_ics_content(trip, user_type='passenger', passenger_name=None):
    """Génère le contenu d'un fichier ICS pour un trajet"""
    
    # Générer un UID unique pour l'événement
    event_uid = f"trip-{trip.id}-{uuid.uuid4().hex[:8]}@covoituramis.com"
    
    # Formatage des dates pour ICS (format UTC)
    start_time = trip.departure_time
    # Estimer 2h de trajet par défaut
    end_time = start_time + timedelta(hours=2)
    
    # Format ICS pour les dates
    start_formatted = start_time.strftime('%Y%m%dT%H%M%S')
    end_formatted = end_time.strftime('%Y%m%dT%H%M%S')
    created_formatted = datetime.utcnow().strftime('%Y%m%dT%H%M%SZ')
    
    # Titre de l'événement selon le type d'utilisateur
    if user_type == 'driver':
        summary = f"Covoiturage: {trip.departure_city} → {trip.arrival_city} (Conducteur)"
        description = f"Vous conduisez ce trajet de covoiturage.\\n"
    else:
        summary = f"Covoiturage: {trip.departure_city} → {trip.arrival_city} (Passager)"
        description = f"Trajet en covoiturage avec {trip.driver.username}.\\n"
    
    # Ajouter les détails du trajet
    description += f"Départ: {trip.departure_city}"
    if trip.departure_address:
        description += f" ({trip.departure_address})"
    description += f"\\nArrivée: {trip.arrival_city}"
    if trip.arrival_address:
        description += f" ({trip.arrival_address})"
    description += f"\\nPrix: {trip.price_per_seat}€ par place"
    if trip.description:
        description += f"\\nNotes: {trip.description}"
    
    # Localisation
    location = trip.departure_address if trip.departure_address else trip.departure_city
    
    # Contenu ICS
    ics_content = f"""BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//CovoiturAmis//CovoiturAmis App//FR
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:{event_uid}
DTSTAMP:{created_formatted}
DTSTART:{start_formatted}
DTEND:{end_formatted}
SUMMARY:{summary}
DESCRIPTION:{description}
LOCATION:{location}
STATUS:CONFIRMED
SEQUENCE:0
BEGIN:VALARM
TRIGGER:-PT30M
DESCRIPTION:Rappel: Covoiturage dans 30 minutes
ACTION:DISPLAY
END:VALARM
END:VEVENT
END:VCALENDAR"""
    
    return ics_content

@calendar_bp.route('/trips/<int:trip_id>/calendar', methods=['GET'])
def download_trip_calendar(trip_id):
    """Télécharger un fichier ICS pour un trajet"""
    try:
        trip = Trip.query.get_or_404(trip_id)
        user_id = request.args.get('user_id')
        
        if not user_id:
            return jsonify({'error': 'user_id requis'}), 400
        
        user = User.query.get_or_404(user_id)
        
        # Déterminer si l'utilisateur est le conducteur ou un passager
        user_type = 'driver' if trip.driver_id == int(user_id) else 'passenger'
        
        # Générer le contenu ICS
        ics_content = generate_ics_content(trip, user_type, user.username)
        
        # Nom du fichier
        filename = f"covoiturage_{trip.departure_city}_{trip.arrival_city}_{trip.departure_time.strftime('%Y%m%d')}.ics"
        
        # Retourner le fichier ICS
        response = Response(
            ics_content,
            mimetype='text/calendar',
            headers={
                'Content-Disposition': f'attachment; filename="{filename}"',
                'Content-Type': 'text/calendar; charset=utf-8'
            }
        )
        
        return response
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@calendar_bp.route('/trips/<int:trip_id>/calendar/google', methods=['GET'])
def get_google_calendar_url(trip_id):
    """Générer une URL pour ajouter l'événement à Google Calendar"""
    try:
        trip = Trip.query.get_or_404(trip_id)
        user_id = request.args.get('user_id')
        
        if not user_id:
            return jsonify({'error': 'user_id requis'}), 400
        
        user = User.query.get_or_404(user_id)
        user_type = 'driver' if trip.driver_id == int(user_id) else 'passenger'
        
        # Formatage des dates pour Google Calendar
        start_time = trip.departure_time
        end_time = start_time + timedelta(hours=2)
        
        start_formatted = start_time.strftime('%Y%m%dT%H%M%S')
        end_formatted = end_time.strftime('%Y%m%dT%H%M%S')
        
        # Titre et description
        if user_type == 'driver':
            title = f"Covoiturage: {trip.departure_city} → {trip.arrival_city} (Conducteur)"
            details = f"Vous conduisez ce trajet de covoiturage."
        else:
            title = f"Covoiturage: {trip.departure_city} → {trip.arrival_city} (Passager)"
            details = f"Trajet en covoiturage avec {trip.driver.username}."
        
        details += f" Départ: {trip.departure_city}"
        if trip.departure_address:
            details += f" ({trip.departure_address})"
        details += f". Arrivée: {trip.arrival_city}"
        if trip.arrival_address:
            details += f" ({trip.arrival_address})"
        details += f". Prix: {trip.price_per_seat}€ par place."
        
        # Localisation
        location = trip.departure_address if trip.departure_address else trip.departure_city
        
        # URL Google Calendar
        google_url = f"https://calendar.google.com/calendar/render?action=TEMPLATE&text={title}&dates={start_formatted}/{end_formatted}&details={details}&location={location}"
        title_encoded = urllib.parse.quote(title)
        details_encoded = urllib.parse.quote(details)
        location_encoded = urllib.parse.quote(location)
        
        google_url = f"https://calendar.google.com/calendar/render?action=TEMPLATE&text={title_encoded}&dates={start_formatted}/{end_formatted}&details={details_encoded}&location={location_encoded}"
        
        return jsonify({
            'google_calendar_url': google_url,
            'title': title,
            'start_time': start_formatted,
            'end_time': end_formatted
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@calendar_bp.route('/trips/<int:trip_id>/calendar/outlook', methods=['GET'])
def get_outlook_calendar_url(trip_id):
    """Générer une URL pour ajouter l'événement à Outlook Calendar"""
    try:
        trip = Trip.query.get_or_404(trip_id)
        user_id = request.args.get('user_id')
        
        if not user_id:
            return jsonify({'error': 'user_id requis'}), 400
        
        user = User.query.get_or_404(user_id)
        user_type = 'driver' if trip.driver_id == int(user_id) else 'passenger'
        
        # Formatage des dates pour Outlook
        start_time = trip.departure_time
        end_time = start_time + timedelta(hours=2)
        
        start_formatted = start_time.strftime('%Y-%m-%dT%H:%M:%S')
        end_formatted = end_time.strftime('%Y-%m-%dT%H:%M:%S')
        
        # Titre et description
        if user_type == 'driver':
            title = f"Covoiturage: {trip.departure_city} → {trip.arrival_city} (Conducteur)"
            body = f"Vous conduisez ce trajet de covoiturage."
        else:
            title = f"Covoiturage: {trip.departure_city} → {trip.arrival_city} (Passager)"
            body = f"Trajet en covoiturage avec {trip.driver.username}."
        
        body += f" Départ: {trip.departure_city}"
        if trip.departure_address:
            body += f" ({trip.departure_address})"
        body += f". Arrivée: {trip.arrival_city}"
        if trip.arrival_address:
            body += f" ({trip.arrival_address})"
        body += f". Prix: {trip.price_per_seat}€ par place."
        
        # Localisation
        location = trip.departure_address if trip.departure_address else trip.departure_city
        
        # URL Outlook Calendar
        outlook_url = f"https://outlook.live.com/calendar/0/deeplink/compose?subject={title}&startdt={start_formatted}&enddt={end_formatted}&body={body}&location={location}"
        title_encoded = urllib.parse.quote(title)
        body_encoded = urllib.parse.quote(body)
        location_encoded = urllib.parse.quote(location)
        
        outlook_url = f"https://outlook.live.com/calendar/0/deeplink/compose?subject={title_encoded}&startdt={start_formatted}&enddt={end_formatted}&body={body_encoded}&location={location_encoded}"
        
        return jsonify({
            'outlook_calendar_url': outlook_url,
            'title': title,
            'start_time': start_formatted,
            'end_time': end_formatted
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@calendar_bp.route('/trips/<int:trip_id>/boarding-pass', methods=['GET'])
def get_boarding_pass(trip_id):
    """Générer une Carte d'Embarquement (Boarding Pass) HTML stylisée"""
    try:
        trip = Trip.query.get_or_404(trip_id)
        user_id = request.args.get('user_id')
        
        if not user_id:
            return jsonify({'error': 'user_id requis'}), 400
            
        user = User.query.get_or_404(user_id)
        user_type = 'Conducteur' if trip.driver_id == int(user_id) else 'Passager'
        
        start_formatted = trip.departure_time.strftime('%d/%m/%Y à %H:%M')
        
        return render_template_string(
            BOARDING_PASS_HTML, 
            trip=trip, 
            user=user, 
            role=user_type,
            driver_name=trip.driver.username,
            start_time=start_formatted
        )
    except Exception as e:
        return f"Erreur lors de la génération de la carte: {str(e)}", 500
