package com.example.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*") // Allow any origin since frontend will just be a local HTML file or simple server
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/{username}")
    public ResponseEntity<User> getOrCreateUser(@PathVariable String username) {
        Optional<User> userOpt = userRepository.findById(username);
        if (userOpt.isPresent()) {
            return ResponseEntity.ok(userOpt.get());
        }
        User newUser = new User(username, 0);
        return ResponseEntity.ok(userRepository.save(newUser));
    }

    @PostMapping("/{username}/score")
    public ResponseEntity<User> updateScore(@PathVariable String username, @RequestBody int newScore) {
        Optional<User> userOpt = userRepository.findById(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (newScore > user.getHighScore()) {
                user.setHighScore(newScore);
                userRepository.save(user);
            }
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<User>> getLeaderboard() {
        return ResponseEntity.ok(userRepository.findTop10ByOrderByHighScoreDesc());
    }
}
