from src.models.user import db
from datetime import datetime

class Reservation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    trip_id = db.Column(db.Integer, db.ForeignKey('trip.id'), nullable=False)
    passenger_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    seats_reserved = db.Column(db.Integer, nullable=False, default=1)
    status = db.Column(db.String(20), nullable=False, default='pending')  # pending, confirmed, cancelled
    message = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f'<Reservation {self.passenger_id} -> Trip {self.trip_id}>'

    def to_dict(self):
        return {
            'id': self.id,
            'trip_id': self.trip_id,
            'passenger_id': self.passenger_id,
            'passenger': self.passenger.to_dict() if self.passenger else None,
            'trip': self.trip.to_dict() if self.trip else None,
            'seats_reserved': self.seats_reserved,
            'status': self.status,
            'message': self.message,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

