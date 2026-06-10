package com.railflow.cargoservice.controller;
 
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.cargoservice.api.APIResponse;
import com.railflow.cargoservice.dto.BookingRequest;
import com.railflow.cargoservice.dto.BookingResponse;
import com.railflow.cargoservice.enums.BookingStatus;
import com.railflow.cargoservice.service.BookingService;

import jakarta.validation.Valid;
 
@RestController
@RequestMapping("/api/bookings")
public class BookingController {
 
    @Autowired private BookingService bookingService;
 
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','OPERATOR','USER','FREIGHT_FORWADER')")
    public ResponseEntity<APIResponse<BookingResponse>> create(@Valid @RequestBody BookingRequest req,
                                                  Authentication auth) {
         
        BookingResponse res=bookingService.create(req,auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(APIResponse.success("Booking successfully created",res));
    }
 
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<List<BookingResponse>>> getAll(
            @RequestParam(required = false) String status) {
        List<BookingResponse> list = (status != null)
                ? bookingService.getAll(status)
                : bookingService.getAll("PENDING");   // default to PENDING
        return ResponseEntity.ok(APIResponse.success("Bookings retrieved", list));
    }

    // Originally commented out in the monolith. Uncommented because asset-service
    // now calls this endpoint via Feign (CargoClient.findBookingById).
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER','OPERATOR','USER','FREIGHT_FORWADER')")
    public ResponseEntity<APIResponse<BookingResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(APIResponse.success("Booking retrieved", bookingService.getById(id)));
    }
 
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER','OPERATOR','USER','FREIGHT_FORWADER')")
    public ResponseEntity<APIResponse<List<BookingResponse>>> getByUser(@PathVariable Long userId,Authentication auth) {
        List<BookingResponse> booking_response=bookingService.getByUserId(userId);
        return ResponseEntity.ok(APIResponse.success("All Bookings retrieved",booking_response));
    }
 
    @GetMapping("/confirmed")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER','OPERATOR','USER')")
    public ResponseEntity<APIResponse<List<BookingResponse>>> getConfirmed() {
        List<BookingResponse> booking_confirmed=bookingService.getConfirmedBooking();
        return ResponseEntity.ok(APIResponse.success("All Bookings retrieved",booking_confirmed));
       
    }
 
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','OPERATOR','FREIGHT_FORWADER')")
    public ResponseEntity<APIResponse<BookingResponse>> update(@PathVariable Long id,
                                                  @Valid @RequestBody BookingRequest req,
                                                  Authentication auth) {
       
        BookingResponse res=bookingService.update(id,req,auth.getName());
        return ResponseEntity.ok(APIResponse.success("Booking Updated",res));
    }
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<BookingResponse>> changeStatus(@PathVariable Long id,
                                                        @Valid @RequestParam BookingStatus newStatus
                                                        ) 
    {
        BookingResponse res=bookingService.changeStatus(id,newStatus);
        return ResponseEntity.ok(APIResponse.success("Status Updated",res));
    }
 
   
}