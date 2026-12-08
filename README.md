# Theatre Ticket Booking Management System

A Spring Boot mini project to create, view, update and cancel theatre ticket bookings, with reports by show date, movie name and customer name.

## Technology
- Java 17
- Spring Boot 3.5.6
- Spring Web / REST API
- Spring Data JPA
- Jakarta Bean Validation
- H2 file database
- HTML, Bootstrap 5 and JavaScript

## Project structure

```text
TheatreTicketBooking
├── pom.xml
├── README.md
└── src
    └── main
        ├── java/com/theatre
        │   ├── TheatreBookingApplication.java
        │   ├── controller/TheatreController.java
        │   ├── dto/TheatreBookingDTO.java
        │   ├── entity/TheatreBooking.java
        │   ├── repository/TheatreRepository.java
        │   └── service
        │       ├── TheatreService.java
        │       └── TheatreServiceImpl.java
        └── resources
            ├── application.properties
            └── static/index.html
```

## Run in Eclipse
1. Extract `TheatreTicketBooking.zip`.
2. Open Eclipse and choose **File → Import → Maven → Existing Maven Projects**.
3. Browse to the extracted `TheatreTicketBooking` folder and select `pom.xml`.
4. Click **Finish** and wait for Maven dependencies to download.
5. Right-click `TheatreBookingApplication.java` → **Run As → Java Application** (or Spring Boot App if Spring Tools is installed).
6. Open `http://localhost:8080` in your browser.

Use JDK 17 or later and ensure Maven dependencies are downloaded. Internet access may be required the first time Maven resolves dependencies and to load the Bootstrap CDN.

## Database
H2 is configured as a file database at `./data/theatrebookingdb`, so saved bookings remain after application restarts.

H2 console: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:file:./data/theatrebookingdb`
- User Name: `sa`
- Password: leave blank

## REST API endpoints

Base URL: `/api/v1/theatre-bookings`

| Operation | Method | Endpoint | Success |
|---|---|---|---|
| Add booking | POST | `/api/v1/theatre-bookings` | 201 |
| Display all | GET | `/api/v1/theatre-bookings` | 200 |
| Get by ID | GET | `/api/v1/theatre-bookings/{id}` | 200 |
| Update | PUT | `/api/v1/theatre-bookings/{id}` | 200 |
| Cancel | DELETE | `/api/v1/theatre-bookings/{id}` | 204 |
| Report by date | GET | `/api/v1/theatre-bookings/reports/date?showDate=2026-12-25` | 200 |
| Report by movie | GET | `/api/v1/theatre-bookings/reports/movie?movieName=Avatar` | 200 |
| Report by customer | GET | `/api/v1/theatre-bookings/reports/customer?customerName=Anu` | 200 |

## Sample POST body

```json
{
  "customerName": "Anu",
  "movieName": "Avatar",
  "showDate": "2026-12-25",
  "showTime": "18:30",
  "seatsBooked": 2,
  "unitPrice": 180.00
}
```

`totalAmount` is calculated by the service. For this example it is `360.00`; do not send it in the request.

## Validation and calculation
- Customer name and movie name are required.
- Show date is required and cannot be in the past.
- If the selected date is today, the show time must be later than the current server time. This is checked in both the browser and service layer.
- Show time must use 24-hour `HH:mm` format, e.g. `18:30`.
- Seats booked must be greater than zero.
- Unit price must be greater than zero.
- `totalAmount = seatsBooked × unitPrice`.
- Movie and customer report searches ignore letter case.

## Notes
- The API returns JSON.
- The frontend is served by Spring Boot from `src/main/resources/static/index.html`. Styling is in `static/css/style.css` and behavior/navigation/API calls are in `static/js/app.js`. The interface has separate Home, New Booking, Bookings and Reports screens with Back to Home navigation.
- If port 8080 is already in use, change `server.port` in `application.properties`.

https://github.com/Hamsa-111/Theatre-Ticket-Booking-Management-System/blob/master/1.png
<img width="1920" height="1080" alt="1" src="https://github.com/user-attachments/assets/73b2feea-2b68-4cf9-8beb-5b3c6a1d4055" />

https://github.com/Hamsa-111/Theatre-Ticket-Booking-Management-System/blob/master/2.png
<img width="1920" height="1080" alt="2" src="https://github.com/user-attachments/assets/9e06a870-dfde-4a3b-8718-85a58ef9686e" />

https://github.com/Hamsa-111/Theatre-Ticket-Booking-Management-System/blob/master/3.png
<img width="1920" height="1080" alt="3" src="https://github.com/user-attachments/assets/dcfeb16d-9f61-4882-b446-7d0274005b18" />

https://github.com/Hamsa-111/Theatre-Ticket-Booking-Management-System/blob/master/4.png
<img width="1920" height="1080" alt="4" src="https://github.com/user-attachments/assets/ae185697-d8a0-4246-967b-20bdd20612ef" />

