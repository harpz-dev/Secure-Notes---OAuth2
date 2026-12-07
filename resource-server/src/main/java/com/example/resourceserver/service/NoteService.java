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
        return noteRepository.findByOwnerId(userId);
    }

    public Note getNoteByIdForUser(Long noteId, String currentUserId) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new IllegalArgumentException("Note not found"));

        // Verify the authenticated user owns this note.
        if (!note.getOwnerId().equals(currentUserId)) {
            throw new AccessDeniedException("Access denied: You do not own this note.");
        }

        return note;
    }

    public Note createNote(String encryptedData, String iv, String currentUserId) {
        Note note = new Note(encryptedData, iv, currentUserId);
        return noteRepository.save(note);
    }

    public Note updateNoteForUser(
            Long noteId, String encryptedData, String iv, String currentUserId) {

        Note note = getNoteByIdForUser(noteId, currentUserId);

        note.setEncryptedData(encryptedData);
        note.setIv(iv);
        note.setUpdatedAt(LocalDateTime.now());

        return noteRepository.save(note);
    }

    public void deleteNoteForUser(Long noteId, String currentUserId) {
        Note note = getNoteByIdForUser(noteId, currentUserId);
        noteRepository.delete(note);
    }
}