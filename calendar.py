from flask import Blueprint, request, jsonify, Response
from src.models.user import db, User
from src.models.trip import Trip
from datetime import datetime, timedelta
import uuid

calendar_bp = Blueprint('calendar', __name__)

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
        
        return jsonify({
            'outlook_calendar_url': outlook_url,
            'title': title,
            'start_time': start_formatted,
            'end_time': end_formatted
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

