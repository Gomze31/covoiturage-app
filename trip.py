from src.models.user import db
from datetime import datetime

class Trip(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    driver_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    departure_city = db.Column(db.String(100), nullable=False)
    arrival_city = db.Column(db.String(100), nullable=False)
    departure_address = db.Column(db.String(200), nullable=True)
    arrival_address = db.Column(db.String(200), nullable=True)
    departure_time = db.Column(db.DateTime, nullable=False)
    available_seats = db.Column(db.Integer, nullable=False, default=1)
    price_per_seat = db.Column(db.Float, nullable=False, default=0.0)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)
    
    # Relations
    reservations = db.relationship('Reservation', backref='trip', lazy=True, cascade='all, delete-orphan')

    def __repr__(self):
        return f'<Trip {self.departure_city} -> {self.arrival_city}>'

    def to_dict(self):
        return {
            'id': self.id,
            'driver_id': self.driver_id,
            'driver': self.driver.to_dict() if self.driver else None,
            'departure_city': self.departure_city,
            'arrival_city': self.arrival_city,
            'departure_address': self.departure_address,
            'arrival_address': self.arrival_address,
            'departure_time': self.departure_time.isoformat() if self.departure_time else None,
            'available_seats': self.available_seats,
            'price_per_seat': self.price_per_seat,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'is_active': self.is_active,
            'reservations_count': len(self.reservations) if self.reservations else 0
        }

