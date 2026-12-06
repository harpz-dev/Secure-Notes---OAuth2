package com.example.resourceserver.controller;

import com.example.resourceserver.model.Note;
import com.example.resourceserver.service.NoteService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('SCOPE_notes.read')")
    public List<Note> getNotes(@AuthenticationPrincipal Jwt jwt) {
        String currentUserId = jwt.getSubject();
        return noteService.getNotesForUser(currentUserId);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_notes.read')")
    public Note getNoteById(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        String currentUserId = jwt.getSubject();
        return noteService.getNoteByIdForUser(id, currentUserId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('SCOPE_notes.write')")
    public Note createNote(
            @RequestBody NoteRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        String currentUserId = jwt.getSubject();

        return noteService.createNote(
                request.encryptedData(),
                request.iv(),
                currentUserId);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasAuthority('SCOPE_notes.write')")
    public Note updateNote(
            @PathVariable Long id,
            @RequestBody NoteRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        String currentUserId = jwt.getSubject();

        return noteService.updateNoteForUser(
                id,
                request.encryptedData(),
                request.iv(),
                currentUserId);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('SCOPE_notes.delete')")
    public void deleteNote(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        String currentUserId = jwt.getSubject();
        noteService.deleteNoteForUser(id, currentUserId);
    }

    public record NoteRequest(String encryptedData, String iv) {
    }
}