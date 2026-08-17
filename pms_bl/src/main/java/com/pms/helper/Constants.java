package com.pms.helper;
import java.util.Random;

public class Constants {
	
	public static String Activity_Modify_User = "MODIFY USER";
	public static String Activity_Modify_ROLE = "MODIFY ROLE";
	public static int default_session_timeout=10;
	
	public static final String DEFAULT_ERROR="{\"STATUS\":\"FAILED\"}";
	public static final String DEFAULT_SUCCESS="{\"STATUS\":\"SUCCESS\"}";
	
	public static String GUI_USERNAME="prepaid";
	public static String GUI_PASSWORD="prepaid";
	public static String GUI_SOURCE_NODE="sixdee";
	public static String GUI_SOURCE_ADDRESS="224.223.10.27";
	public static String GUI_CHANNEL="GUI";
	public static String GUI_CHANNEL_1="USSD";
	public static String GUI_CHANNEL_ADMIN="admin";
	public static String GUI_SESSIONID="3319537598789796";
	

	public static String END_USER_TIER_ID= "5";
	public static String END_USER_DUMMY_TIER_ID= "ENDUSER";
	public static String END_USER_DUMMY_STRING= "_EndUser";
	public static String ACCOUNT_ID_SUPERADMIN= "100000";

	public static String CUSTOMER_TYPE_SFT = "1";
	public static String CUSTOMER_TYPE_M2MIC = "2";
	public static String TIER_ID_MVNO = "2";


	public static final String SUPER_USER_DELETE_ERROR="{\"STATUS\":\"SUPER_USER_PRESENT\"";
	public static final String CANNOT_DELETE_OWN_USER_DATA="{\"STATUS\":\"CANNOT_DELETE_OWN_USER_DATA\"}";
	
	public static final String Operation_Code_CCRI = "START";
	public static final String Operation_Code_CCRU = "UPDATE";
	public static final String Operation_Code_CCRT = "STOP";
	public static final String Operation_Code_DIRECT_DEBIT = "DIRECT_DEBIT";
	public static final String Operation_Code_SL_START = "SL_START";

	
	
}
