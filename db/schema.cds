namespace my.bookshop;

entity Books
{
    key id : UUID;
    title : String;
    author : String;
    price : Decimal;
    stock : Integer;
    location : String;
    genre : String;
}
