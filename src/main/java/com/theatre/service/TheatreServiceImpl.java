package com.theatre.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.theatre.dto.TheatreBookingDTO;
import com.theatre.entity.TheatreBooking;
import com.theatre.repository.TheatreRepository;

@Service
@Transactional
public class TheatreServiceImpl implements TheatreService {

    private final TheatreRepository repository;

    public TheatreServiceImpl(TheatreRepository repository) {
        this.repository = repository;
    }

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {
        validateShowDateTime(dto);
        TheatreBooking booking = toEntity(dto);
        booking.setTotalAmount(calculateTotal(dto.getSeatsBooked(), dto.getUnitPrice()));
        return toDTO(repository.save(booking));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getAllBookings() {
        return repository.findAll().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TheatreBookingDTO getBookingById(Integer id) {
        return toDTO(findBooking(id));
    }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        validateShowDateTime(dto);
        TheatreBooking booking = findBooking(id);
        booking.setCustomerName(dto.getCustomerName());
        booking.setMovieName(dto.getMovieName());
        booking.setShowDate(dto.getShowDate());
        booking.setShowTime(dto.getShowTime());
        booking.setSeatsBooked(dto.getSeatsBooked());
        booking.setUnitPrice(dto.getUnitPrice());
        booking.setTotalAmount(calculateTotal(dto.getSeatsBooked(), dto.getUnitPrice()));
        return toDTO(repository.save(booking));
    }

    @Override
    public void cancelBooking(Integer id) {
        repository.delete(findBooking(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByDate(LocalDate showDate) {
        return repository.findByShowDate(showDate).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByMovie(String movieName) {
        return repository.findByMovieNameIgnoreCase(movieName).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByCustomer(String customerName) {
        return repository.findByCustomerNameIgnoreCase(customerName).stream().map(this::toDTO).toList();
    }

    private TheatreBooking findBooking(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Booking not found with id: " + id));
    }

    private void validateShowDateTime(TheatreBookingDTO dto) {
        try {
            LocalTime showTime = LocalTime.parse(dto.getShowTime());
            LocalDateTime showDateTime = LocalDateTime.of(dto.getShowDate(), showTime);
            if (!showDateTime.isAfter(LocalDateTime.now())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Show date and time must be in the future. Past shows cannot be booked.");
            }
        } catch (DateTimeParseException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Show time must be in 24-hour HH:mm format, for example 18:30.");
        }
    }

    private BigDecimal calculateTotal(Integer seats, BigDecimal unitPrice) {
        return unitPrice.multiply(BigDecimal.valueOf(seats));
    }

    private TheatreBooking toEntity(TheatreBookingDTO dto) {
        TheatreBooking booking = new TheatreBooking();
        booking.setCustomerName(dto.getCustomerName().trim());
        booking.setMovieName(dto.getMovieName().trim());
        booking.setShowDate(dto.getShowDate());
        booking.setShowTime(dto.getShowTime());
        booking.setSeatsBooked(dto.getSeatsBooked());
        booking.setUnitPrice(dto.getUnitPrice());
        return booking;
    }

    private TheatreBookingDTO toDTO(TheatreBooking booking) {
        TheatreBookingDTO dto = new TheatreBookingDTO();
        dto.setBookingId(booking.getBookingId());
        dto.setCustomerName(booking.getCustomerName());
        dto.setMovieName(booking.getMovieName());
        dto.setShowDate(booking.getShowDate());
        dto.setShowTime(booking.getShowTime());
        dto.setSeatsBooked(booking.getSeatsBooked());
        dto.setUnitPrice(booking.getUnitPrice());
        dto.setTotalAmount(booking.getTotalAmount());
        return dto;
    }
}
