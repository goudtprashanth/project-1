const { useState, useEffect, useRef } = React;

const API_URL = '/api';

// --- GAME LOGIC ---
const GameCanvas = ({ onGameOver, scoreRef }) => {
    const canvasRef = useRef(null);
    const [lives, setLives] = useState(3);
    const [score, setScore] = useState(0);

    useEffect(() => {
        scoreRef.current = score;
    }, [score]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationId;
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const catcher = {
            width: 120,
            height: 20,
            x: canvas.width / 2 - 60,
            y: canvas.height - 50,
            color: '#3b82f6',
            glow: '#60a5fa'
        };

        const balls = [];
        let frameCount = 0;
        let currentLives = 3;
        let currentScore = 0;

        const spawnBall = () => {
            const size = Math.random() * 15 + 10;
            balls.push({
                x: Math.random() * (canvas.width - size * 2) + size,
                y: -size,
                radius: size,
                speed: Math.random() * 3 + (2 + currentScore * 0.1), // Increases speed over time
                color: `hsl(${Math.random() * 360}, 80%, 60%)`
            });
        };

        const update = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw Catcher (Glassmorphism style)
            ctx.shadowBlur = 20;
            ctx.shadowColor = catcher.glow;
            ctx.fillStyle = catcher.color;
            ctx.beginPath();
            ctx.roundRect(catcher.x, catcher.y, catcher.width, catcher.height, 10);
            ctx.fill();
            ctx.shadowBlur = 0; // reset

            // Update & Draw Balls
            for (let i = balls.length - 1; i >= 0; i--) {
                const b = balls[i];
                b.y += b.speed;

                // Draw ball
                ctx.shadowBlur = 15;
                ctx.shadowColor = b.color;
                ctx.fillStyle = b.color;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                // Collision detection with catcher
                if (b.y + b.radius >= catcher.y && 
                    b.y - b.radius <= catcher.y + catcher.height &&
                    b.x >= catcher.x && 
                    b.x <= catcher.x + catcher.width) {
                    
                    // Caught
                    balls.splice(i, 1);
                    currentScore += 10;
                    setScore(currentScore);
                    
                    // Visual feedback effect could be added here
                    continue;
                }

                // Missed
                if (b.y - b.radius > canvas.height) {
                    balls.splice(i, 1);
                    currentLives -= 1;
                    setLives(currentLives);

                    if (currentLives <= 0) {
                        cancelAnimationFrame(animationId);
                        onGameOver(currentScore);
                        return;
                    }
                }
            }

            // Spawn logic
            frameCount++;
            if (frameCount % Math.max(20, 60 - Math.floor(currentScore / 20)) === 0) {
                spawnBall();
            }

            animationId = requestAnimationFrame(update);
        };

        const handleMouseMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            let newX = e.clientX - rect.left - catcher.width / 2;
            if (newX < 0) newX = 0;
            if (newX > canvas.width - catcher.width) newX = canvas.width - catcher.width;
            catcher.x = newX;
        };

        const handleTouchMove = (e) => {
            // Prevent default to stop page scrolling while playing
            e.preventDefault(); 
            const rect = canvas.getBoundingClientRect();
            let newX = e.touches[0].clientX - rect.left - catcher.width / 2;
            if (newX < 0) newX = 0;
            if (newX > canvas.width - catcher.width) newX = canvas.width - catcher.width;
            catcher.x = newX;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        
        // Handle Resize
        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            catcher.y = canvas.height - 50;
        };
        window.addEventListener('resize', handleResize);

        update();

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return (
        <div className="game-container">
            <div className="game-overlay">
                <div className="game-stat score">Score: {score}</div>
                <div className="game-stat lives">
                    {"❤️".repeat(lives)}{"🤍".repeat(3 - lives)}
                </div>
            </div>
            <canvas ref={canvasRef}></canvas>
        </div>
    );
};

// --- MAIN APP ---
const App = () => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [username, setUsername] = useState(localStorage.getItem('username'));
    const [view, setView] = useState(token ? 'menu' : 'login'); // login, signup, menu, playing
    
    const [formUser, setFormUser] = useState('');
    const [formPass, setFormPass] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const [lastScore, setLastScore] = useState(0);
    const scoreRef = useRef(0);
    const [leaderboard, setLeaderboard] = useState([]);

    useEffect(() => {
        if (view === 'menu' && token) {
            fetchLeaderboard();
        }
    }, [view, token]);

    const fetchLeaderboard = async () => {
        try {
            const res = await fetch(`${API_URL}/scores/top`);
            const data = await res.json();
            setLeaderboard(data);
        } catch (e) {
            console.error("Failed to fetch leaderboard");
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: formUser, password: formPass })
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('username', data.username);
                setToken(data.token);
                setUsername(data.username);
                setView('menu');
            } else {
                setError(data.message || 'Login failed');
            }
        } catch (e) {
            setError('Network error');
        }
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const res = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: formUser, password: formPass })
            });
            const data = await res.json();
            if (res.ok) {
                setSuccess('Registration successful! Please login.');
                setView('login');
                setFormPass('');
            } else {
                setError(data.message || 'Registration failed');
            }
        } catch (e) {
            setError('Network error');
        }
    };

    const handleGameOver = async (finalScore) => {
        setLastScore(finalScore);
        setView('menu');
        
        // Save score
        if (token && finalScore > 0) {
            try {
                await fetch(`${API_URL}/scores/save`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ score: finalScore })
                });
                fetchLeaderboard();
            } catch (e) {
                console.error("Failed to save score");
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        setToken(null);
        setUsername(null);
        setView('login');
    };

    if (view === 'playing') {
        return <GameCanvas onGameOver={handleGameOver} scoreRef={scoreRef} />;
    }

    return (
        <div className="glass-panel form-container">
            {view === 'login' && (
                <form onSubmit={handleLogin}>
                    <h2>Welcome Back</h2>
                    {error && <div className="error-msg">{error}</div>}
                    {success && <div className="success-msg">{success}</div>}
                    <div className="input-group">
                        <label>Username</label>
                        <input type="text" required value={formUser} onChange={e => setFormUser(e.target.value)} />
                    </div>
                    <div className="input-group">
                        <label>Password</label>
                        <input type="password" required value={formPass} onChange={e => setFormPass(e.target.value)} />
                    </div>
                    <button type="submit" className="btn">Start Playing</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setView('signup')}>Create Account</button>
                </form>
            )}

            {view === 'signup' && (
                <form onSubmit={handleSignup}>
                    <h2>Create Account</h2>
                    {error && <div className="error-msg">{error}</div>}
                    <div className="input-group">
                        <label>Username</label>
                        <input type="text" required minLength="3" maxLength="20" value={formUser} onChange={e => setFormUser(e.target.value)} />
                    </div>
                    <div className="input-group">
                        <label>Password</label>
                        <input type="password" required minLength="6" value={formPass} onChange={e => setFormPass(e.target.value)} />
                    </div>
                    <button type="submit" className="btn">Sign Up</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setView('login')}>Back to Login</button>
                </form>
            )}

            {view === 'menu' && (
                <div style={{textAlign: 'center'}}>
                    <button className="btn btn-secondary logout-btn" onClick={handleLogout}>Logout</button>
                    <h2>Hello, {username}!</h2>
                    {lastScore > 0 && <h3 style={{color: '#10b981'}}>Last Score: {lastScore}</h3>}
                    <button className="btn" onClick={() => setView('playing')} style={{padding: '1.2rem', fontSize: '1.2rem', marginBottom: '2rem'}}>
                        ▶ Play Game
                    </button>
                    
                    <h3>Top Scores</h3>
                    <div className="leaderboard">
                        {leaderboard.length === 0 ? <p style={{textAlign:'center', color: '#94a3b8'}}>No scores yet!</p> : null}
                        {leaderboard.map((item, i) => (
                            <div className="leaderboard-item" key={i}>
                                <span>{i+1}. {item.username}</span>
                                <span style={{color: '#10b981', fontWeight: 'bold'}}>{item.score}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
