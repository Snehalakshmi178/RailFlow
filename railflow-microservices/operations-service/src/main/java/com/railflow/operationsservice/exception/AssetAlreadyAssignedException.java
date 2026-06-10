package com.railflow.operationsservice.exception;

public class AssetAlreadyAssignedException extends RuntimeException{
	public AssetAlreadyAssignedException(String message) {
		super(message);
	}

}
