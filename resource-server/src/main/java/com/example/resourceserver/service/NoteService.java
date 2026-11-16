package com.example.resourceserver.service;

import com.example.resourceserver.model.Note;
import com.example.resourceserver.repository.NoteRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NoteService {

    private final NoteRepository noteRepository;

    public NoteService(NoteRepository noteRepository) {
        this.noteRepository = noteRepository;
    }

    public List<Note> getNotesForUser(String userId) {
        List<Note> notes = noteRepository.findByOwnerId(userId);
        
        // provision default note if new user has no notes yet
        if (notes.isEmpty()) {
            Note welcomeNote = new Note(
                "Welcome to Secure Notes!",
                "Your workspace was automatically initialized for owner ID: " + userId + ". " +
                "This note confirms successful OAuth 2.0 PKCE authentication and JWT 'sub' claim validation.",
                userId
            );
            Note saved = noteRepository.save(welcomeNote);
            return List.of(saved);
        }
        return notes;
    }

    public Note getNoteByIdForUser(Long noteId, String currentUserId) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new IllegalArgumentException("Note not found"));

        // verify token sub matches note owner
        if (!note.getOwnerId().equals(currentUserId)) {
            throw new AccessDeniedException("Access denied: You do not own this note.");
        }
        return note;
    }

    public Note createNote(String title, String content, String currentUserId) {
        Note note = new Note(title, content, currentUserId);
        return noteRepository.save(note);
    }

    public Note updateNoteForUser(Long noteId, String title, String content, String currentUserId) {
        Note note = getNoteByIdForUser(noteId, currentUserId);
        note.setTitle(title);
        note.setContent(content);
        note.setUpdatedAt(LocalDateTime.now());
        return noteRepository.save(note);
    }

    public void deleteNoteForUser(Long noteId, String currentUserId) {
        Note note = getNoteByIdForUser(noteId, currentUserId);
        noteRepository.delete(note);
    }
}
