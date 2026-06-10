package com.railflow.assetservice.exception;

public class AssetAlreadyAssignedException extends RuntimeException{
	public AssetAlreadyAssignedException(String message) {
		super(message);
	}

}
