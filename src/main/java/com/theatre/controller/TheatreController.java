package com.theatre.controller;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.theatre.dto.TheatreBookingDTO;
import com.theatre.service.TheatreService;

@RestController
@RequestMapping("/api/v1/theatre-bookings")
@CrossOrigin(origins = "*")
public class TheatreController {

    private final TheatreService service;

    public TheatreController(TheatreService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TheatreBookingDTO addBooking(@Valid @RequestBody TheatreBookingDTO dto) {
        return service.addBooking(dto);
    }

    @GetMapping
    public List<TheatreBookingDTO> getAllBookings() {
        return service.getAllBookings();
    }

    @GetMapping("/{id}")
    public TheatreBookingDTO getBookingById(@PathVariable Integer id) {
        return service.getBookingById(id);
    }

    @PutMapping("/{id}")
    public TheatreBookingDTO updateBooking(@PathVariable Integer id,
                                           @Valid @RequestBody TheatreBookingDTO dto) {
        return service.updateBooking(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancelBooking(@PathVariable Integer id) {
        service.cancelBooking(id);
    }

    @GetMapping("/reports/date")
    public List<TheatreBookingDTO> reportByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate) {
        return service.getBookingsByDate(showDate);
    }

    @GetMapping("/reports/movie")
    public List<TheatreBookingDTO> reportByMovie(@RequestParam String movieName) {
        return service.getBookingsByMovie(movieName);
    }

    @GetMapping("/reports/customer")
    public List<TheatreBookingDTO> reportByCustomer(@RequestParam String customerName) {
        return service.getBookingsByCustomer(customerName);
    }
}
