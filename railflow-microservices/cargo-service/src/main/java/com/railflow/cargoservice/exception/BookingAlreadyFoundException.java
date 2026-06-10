package com.railflow.cargoservice.exception;

public class BookingAlreadyFoundException extends RuntimeException{
	public BookingAlreadyFoundException(String message) {
		super(message);
	}

}
