package com.railflow.operationsservice.exception;

public class BookingAlreadyFoundException extends RuntimeException{
	public BookingAlreadyFoundException(String message) {
		super(message);
	}

}
