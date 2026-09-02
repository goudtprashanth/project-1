import os
from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from models import db, User, Score, BestScore
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'spiderman_secret_key_123'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///spidy.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()

@app.route('/')
def index():
    if 'user_id' in session:
        return redirect(url_for('game'))
    return render_template('index.html')

@app.route('/game')
def game():
    if 'user_id' not in session:
        return redirect(url_for('index'))
    return render_template('game.html')

@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if User.query.filter_by(email=email).first() or User.query.filter_by(username=username).first():
        return jsonify({'error': 'User already exists'}), 400

    new_user = User(username=username, email=email)
    new_user.set_password(password)
    
    db.session.add(new_user)
    db.session.commit()
    
    session['user_id'] = new_user.id
    session['username'] = new_user.username
    
    return jsonify({'success': True, 'message': 'Registered successfully'})

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = User.query.filter_by(email=email).first()
    if user and user.check_password(password):
        user.last_login = datetime.utcnow()
        db.session.commit()
        
        session['user_id'] = user.id
        session['username'] = user.username
        return jsonify({'success': True, 'message': 'Logged in successfully'})
    
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    session.pop('username', None)
    return jsonify({'success': True})

@app.route('/api/score', methods=['POST'])
def save_score():
    if 'user_id' not in session:
        return jsonify({'error': 'Unauthorized'}), 401
    
    data = request.get_json()
    score_val = data.get('score', 0)
    user_id = session['user_id']
    
    new_score = Score(user_id=user_id, score=score_val)
    db.session.add(new_score)
    
    best_score = BestScore.query.filter_by(user_id=user_id).first()
    if not best_score:
        best_score = BestScore(user_id=user_id, highest_score=score_val)
        db.session.add(best_score)
    elif score_val > best_score.highest_score:
        best_score.highest_score = score_val
        
    db.session.commit()
    
    return jsonify({'success': True, 'best_score': best_score.highest_score})

@app.route('/api/leaderboard', methods=['GET'])
def leaderboard():
    top_scores = db.session.query(BestScore, User).join(User).order_by(BestScore.highest_score.desc()).limit(10).all()
    results = []
    for rank, (best, user) in enumerate(top_scores, start=1):
        results.append({
            'rank': rank,
            'username': user.username,
            'highest_score': best.highest_score,
            'is_current_user': user.id == session.get('user_id')
        })
    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True)
