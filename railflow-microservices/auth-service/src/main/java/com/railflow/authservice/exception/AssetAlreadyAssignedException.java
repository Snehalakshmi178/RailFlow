package com.railflow.authservice.exception;

public class AssetAlreadyAssignedException extends RuntimeException{
	public AssetAlreadyAssignedException(String message) {
		super(message);
	}

}
