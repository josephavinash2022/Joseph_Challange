package com.finpay;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.notNullValue;

public class TransactionApiTest {
    private String token;

    @BeforeClass
    public void setup() {
        RestAssured.baseURI = System.getProperty("baseUrl", "http://127.0.0.1:3100");
        given().post("/api/test/reset").then().statusCode(200);

        token = given()
                .contentType(ContentType.JSON)
                .body("{\"email\":\"avinash@finpay.io\",\"password\":\"FinPay2026!\"}")
                .when()
                .post("/api/auth/login")
                .then()
                .statusCode(200)
                .extract()
                .path("token");
    }

    @Test(groups = {"api", "smoke"})
    public void shouldTransferFundsAndPreserveTotalBalance() {
        given()
                .contentType(ContentType.JSON)
                .header("Authorization", "Bearer " + token)
                .body("{\"fromAccountId\":\"chk-101\",\"toAccountId\":\"sav-202\",\"amount\":150.00,\"memo\":\"REST Assured check\"}")
                .when()
                .post("/api/transfers")
                .then()
                .statusCode(201)
                .body("transaction.id", notNullValue())
                .body("transaction.status", equalTo("COMPLETED"))
                .body("accounts.find { it.id == 'chk-101' }.balance", equalTo(4850.0f));
    }
}
